const TENANT='https://kvjrxcvxwoezajarvtgb.supabase.co',ORIGIN='https://edumoney-web.diegoluissantospabon.chatgpt.site';
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v);
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
export const backupSubject=async id=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id.toLowerCase())));
export async function workspaceBackupAccess(id,key){const k=await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g),b=>parseInt(b,16)),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode('edumoney-account-sync-v1:'+id.toLowerCase()+':access')));}
export async function registerAccountBackup(bucket,id,access){
 if(!uuid(id)||!/^[a-f0-9]{64}$/.test(access))throw Error('invalid');
 const subject=await backupSubject(id),hash=await backupSubject(access);
 if(await bucket.get('erased-accounts/v1/'+subject)||await bucket.get('revoked-sync/v1/'+hash))throw Error('revoked');
 const ownerKey='backup-owners/v1/'+hash,index='account-backups/v1/'+subject+'/'+hash;
 let owner=await bucket.get(ownerKey);
 if(!owner){const value={subject,createdAt:new Date().toISOString()};const result=await bucket.put(ownerKey,JSON.stringify(value),{onlyIf:{etagDoesNotMatch:'*'}});owner=result?{json:async()=>value}:await bucket.get(ownerKey);}
 const record=await owner?.json();if(record?.subject!==subject||!Number.isFinite(Date.parse(record.createdAt)))throw Error('another_account');
 await bucket.put(index,JSON.stringify({createdAt:record.createdAt}));
 // Concurrent erasure takes precedence over enrollment, including requests already in flight.
 if(await bucket.get('erased-accounts/v1/'+subject)){await eraseRegisteredBackup(bucket,subject,hash);throw Error('revoked');}
 return {id:hash,createdAt:record.createdAt};
}
export async function eraseRegisteredBackup(bucket,subject,hash){
 if(!/^[a-f0-9]{64}$/.test(subject)||!/^[a-f0-9]{64}$/.test(hash))throw Error('invalid');
 const ownerKey='backup-owners/v1/'+hash,owned=await bucket.get(ownerKey);
 if(owned&&(await owned.json()).subject!==subject)throw Error('another_account');
 await bucket.put('revoked-sync/v1/'+hash,'1');await bucket.put('encrypted-sync/'+hash,'',{customMetadata:{deleted:'1'}});
 const empty=await bucket.get('encrypted-sync/'+hash);if(!empty||await empty.text()!=='')throw Error('pending');
 await bucket.delete('account-backups/v1/'+subject+'/'+hash);await bucket.delete(ownerKey);
}
export async function eraseRegisteredAccountBackups(bucket,id){
 const subject=await backupSubject(id),prefix='account-backups/v1/'+subject+'/',page=await bucket.list({prefix,limit:100});
 for(const obj of page.objects){if(!obj.key.startsWith(prefix))throw Error('invalid_index');const hash=obj.key.slice(prefix.length);if(!/^[a-f0-9]{64}$/.test(hash))throw Error('invalid_index');await eraseRegisteredBackup(bucket,subject,hash);}
 if(page.truncated)throw Error('more_backups_pending');
}
async function smallBody(request){const reader=request.body?.getReader();if(!reader)return '';let size=0,text='';const decoder=new TextDecoder();for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>512){await reader.cancel();return null;}text+=decoder.decode(part.value,{stream:true});}return text+decoder.decode();}
export async function handleBackupRegistry(request,env,config,fetcher=fetch){
 const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(!['GET','POST'].includes(request.method))return reply(405,{error:'method'});
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==ORIGIN)return reply(403,{error:'origin'});
 const auth=request.headers.get('Authorization')??'';if(!/^Bearer [A-Za-z0-9._-]{20,8192}$/.test(auth))return reply(401,{error:'signin_required'});
 if(!config?.enabled||config.url!==TENANT||!env.BUCKET)return reply(503,{error:'unavailable'});
 try{
  const headers={Authorization:auth,apikey:config.publishableKey},r=await fetcher(TENANT+'/auth/v1/user',{headers,signal:AbortSignal.timeout(10000)});if(!r.ok)return reply(401,{error:'signin_required'});const user=await r.json();if(!uuid(user?.id)||!user.email_confirmed_at)return reply(403,{error:'unconfirmed'});
  const state=await fetcher(TENANT+'/rest/v1/edumoney_account_access?user_id=eq.'+user.id+'&select=status',{headers,signal:AbortSignal.timeout(10000)});if(!state.ok)throw Error('state');const states=await state.json();if(!Array.isArray(states)||states.some(v=>v.status!=='active'))return reply(403,{error:'access'});
  const subject=await backupSubject(user.id),prefix='account-backups/v1/'+subject+'/';if(await env.BUCKET.get('erased-accounts/v1/'+subject))return reply(403,{error:'access'});
  if(request.method==='GET'){const cursor=new URL(request.url).searchParams.get('cursor')??undefined;if(cursor&&cursor.length>2048)return reply(400,{error:'cursor'});const page=await env.BUCKET.list({prefix,limit:40,...(cursor?{cursor}:{})});const copies=[];for(const item of page.objects){if(!item.key.startsWith(prefix))throw Error('invalid_index');const id=item.key.slice(prefix.length);if(!/^[a-f0-9]{64}$/.test(id))throw Error('invalid_index');const entry=await env.BUCKET.get(item.key);if(entry){const {createdAt}=await entry.json();if(!Number.isFinite(Date.parse(createdAt)))throw Error('invalid_index');copies.push({id,createdAt});}}return reply(200,{copies,cursor:page.truncated?page.cursor:null});}
  if(Number(request.headers.get('Content-Length'))>512)return reply(413,{error:'size'});const text=await smallBody(request);if(text===null)return reply(413,{error:'size'});let body;try{body=JSON.parse(text);}catch{return reply(400,{error:'body'});}
  if(body?.action==='register'&&Object.keys(body).sort().join(',')==='access,action'){return reply(200,{copy:await registerAccountBackup(env.BUCKET,user.id,body.access)});}
  if(body?.action==='erase'&&Object.keys(body).sort().join(',')==='action,confirmation,id'&&/^[a-f0-9]{64}$/.test(body.id)&&body.confirmation==='ELIMINAR COPIA '+body.id){const existing=await env.BUCKET.get(prefix+body.id);if(!existing)return reply(404,{error:'not_found'});await eraseRegisteredBackup(env.BUCKET,subject,body.id);return reply(200,{erased:true});}
  return reply(400,{error:'confirmation'});
 }catch(e){return reply(e.message==='another_account'?409:503,{error:'registry_pending'});}
}
