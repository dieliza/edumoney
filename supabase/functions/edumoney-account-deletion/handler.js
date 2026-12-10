import {ownerAssuranceSatisfied} from '../_shared/owner-assurance.js';
import {deletionDueAt,receiptExpiresAt} from './policy.js';
const ORIGIN='https://edumoney-web.diegoluissantospabon.chatgpt.site';
const TENANT='https://kvjrxcvxwoezajarvtgb.supabase.co';
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v);
const safe=row=>row?{id:row.request_id,status:row.status,requestedAt:row.requested_at,reviewedAt:row.reviewed_at,dueAt:deletionDueAt(row.requested_at),receiptExpiresAt:receiptExpiresAt(row.erasure_completed_at)}:null;
async function body(request){const reader=request.body?.getReader();if(!reader)return null;const chunks=[];let size=0;for(;;){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>2048){await reader.cancel();throw Error('size');}chunks.push(r.value);}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return JSON.parse(new TextDecoder().decode(bytes));}
/** Requests plus explicit owner execution. No client can select a target account. */
export async function handleDeletionRequest(request,env,fetcher=fetch){
 const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
 const reply=(status,data)=>new Response(status===204?null:JSON.stringify(data),{status,headers});
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==ORIGIN)return reply(403,{error:'origin'});
 if(request.method==='OPTIONS')return reply(204,null);if(!['GET','POST'].includes(request.method))return reply(405,{error:'method'});
 const token=request.headers.get('Authorization')??'';if(!/^Bearer [A-Za-z0-9._-]{20,8192}$/.test(token))return reply(401,{error:'signin_required'});
 if(env.SUPABASE_URL?.replace(/\/$/,'')!==TENANT||!env.SUPABASE_SERVICE_ROLE_KEY)return reply(503,{error:'unavailable'});
 const secret=env.SUPABASE_SERVICE_ROLE_KEY,adminHeaders={apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json'};
 async function api(path,options={},allowMissing=false){const response=await fetcher(TENANT+path,{...options,headers:{...adminHeaders,...options.headers},signal:AbortSignal.timeout(15000)});const data=await response.json().catch(()=>null);if(allowMissing&&response.status===404)return null;if(!response.ok)throw Error('backend');return data;}
 try{
  const verified=await fetcher(TENANT+'/auth/v1/user',{headers:{apikey:env.SUPABASE_ANON_KEY??secret,Authorization:token},signal:AbortSignal.timeout(15000)});if(!verified.ok)return reply(401,{error:'signin_required'});const caller=await verified.json(),id=caller?.id;if(!uuid(id))return reply(401,{error:'signin_required'});
  const fresh=await api('/auth/v1/admin/users/'+id),user=fresh?.user??fresh;if(user?.id!==id||!user.email_confirmed_at||user.deleted_at||(user.banned_until&&Date.parse(user.banned_until)>Date.now()))return reply(401,{error:'signin_required'});
  const owner=user.app_metadata?.edumoney_admin===true;
  if(owner&&!ownerAssuranceSatisfied(user,token))return reply(403,{error:'mfa_required'});
  const root='/rest/v1/edumoney_account_deletion_requests',columns='user_id,request_id,status,requested_at,reviewed_at,reviewed_by,erasure_completed_at';
  async function mine(){const rows=await api(root+'?user_id=eq.'+id+'&select='+columns);if(!Array.isArray(rows))throw Error('backend');return rows[0]??null;}
  if(request.method==='GET'){
   const url=new URL(request.url);if(url.searchParams.get('view')==='owner'){
    if(!owner)return reply(403,{error:'owner_required'});const page=Number(url.searchParams.get('page')??1);if(!Number.isInteger(page)||page<1||page>100000)return reply(400,{error:'page'});
    const rows=await api(root+'?select='+columns+'&order=requested_at.asc,request_id.asc&limit=40&offset='+((page-1)*40));if(!Array.isArray(rows))throw Error('backend');return reply(200,{requests:rows.map(r=>({...safe(r),userId:r.user_id})),page,hasMore:rows.length===40});
   }
   return reply(200,{request:safe(await mine())});
  }
  let input;try{input=await body(request);}catch(e){return reply(e.message==='size'?413:400,{error:'request'});}
  if(input?.action==='erase'){
   if(!owner)return reply(403,{error:'owner_required'});
   if(Object.keys(input).sort().join(',')!=='action,confirmation,requestId'||!uuid(input.requestId)||input.confirmation!=='ELIMINAR '+input.requestId)return reply(400,{error:'confirmation_required'});
   const rows=await api(root+'?request_id=eq.'+input.requestId+'&select='+columns);const row=rows?.[0];if(!row)return reply(404,{error:'not_found'});
   if(!uuid(row.user_id)||row.user_id===id)return reply(409,{error:'protected_owner'});
   if(row.status==='server_erased')return reply(200,{request:{...safe(row),userId:row.user_id}});
   if(!['reviewing','erasing'].includes(row.status))return reply(409,{error:'review_required'});
   const target=await api('/auth/v1/admin/users/'+row.user_id,{},true);if((target?.user??target)?.app_metadata?.edumoney_admin===true)return reply(409,{error:'protected_owner'});
   // Record intent before side effects. A failed or lost response leaves a resumable erasing request.
   await api(root+'?request_id=eq.'+row.request_id+'&status=eq.reviewing',{method:'PATCH',body:JSON.stringify({status:'erasing'})});
   await api('/rest/v1/edumoney_account_access',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:row.user_id,status:'deleted',updated_at:new Date().toISOString(),updated_by:id})});
   await api('/rest/v1/rpc/edumoney_admin_revoke_sessions',{method:'POST',body:JSON.stringify({actor_id:id,target_id:row.user_id})});
   const purged=await fetcher(ORIGIN+'/api/account-deletion/storage',{method:'POST',headers:{Origin:ORIGIN,Authorization:token,'Content-Type':'application/json'},body:JSON.stringify({userId:row.user_id,requestId:row.request_id,confirmation:'BORRAR COPIA VINCULADA '+row.request_id}),signal:AbortSignal.timeout(20000)});
   const result=await purged.json().catch(()=>null);if(!purged.ok||result?.scope!=='account-linked-server-storage'||result.erased!==true||result.unlinkedAndLocalCopiesIncluded!==false)throw Error('storage_pending');
   await api('/auth/v1/admin/users/'+row.user_id,{method:'DELETE',body:JSON.stringify({should_soft_delete:false})},true);
   if(await api('/auth/v1/admin/users/'+row.user_id,{},true))throw Error('identity_pending');
   await api(root+'?request_id=eq.'+row.request_id+'&status=eq.erasing',{method:'PATCH',body:JSON.stringify({status:'server_erased',erasure_completed_at:new Date().toISOString()})});
   const done=await api(root+'?request_id=eq.'+row.request_id+'&select='+columns);if(done?.[0]?.status!=='server_erased')throw Error('completion_pending');
   return reply(200,{request:{...safe(done[0]),userId:row.user_id}});
  }
  if(input?.action==='review'){
   if(!owner)return reply(403,{error:'owner_required'});if(Object.keys(input).sort().join(',')!=='action,requestId'||!uuid(input.requestId))return reply(400,{error:'request'});
   await api(root+'?request_id=eq.'+input.requestId+'&status=eq.pending',{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({status:'reviewing',reviewed_at:new Date().toISOString(),reviewed_by:id})});
   const rows=await api(root+'?request_id=eq.'+input.requestId+'&select='+columns);return rows?.[0]?reply(200,{request:{...safe(rows[0]),userId:rows[0].user_id}}):reply(404,{error:'not_found'});
  }
  if(!input||Object.keys(input).sort().join(',')!=='acknowledged,confirmation'||input.acknowledged!==true||input.confirmation!=='ELIMINAR CUENTA')return reply(400,{error:'confirmation_required'});
  if(owner)return reply(409,{error:'protected_owner'});
  await api(root,{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({user_id:id})});
  const row=await mine();if(!row)throw Error('backend');return reply(200,{request:safe(row),message:'Solicitud recibida para revisión. La cuenta y las copias locales todavía no se han eliminado.'});
 }catch{return reply(503,{error:'verification_pending',message:'No pudimos confirmar todos los pasos. Consulta el estado antes de reintentar; una eliminación en curso puede estar parcialmente completada.'});}
}
