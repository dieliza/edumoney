import {ownerAssuranceSatisfied} from '../supabase/functions/_shared/owner-assurance.js';
import {eraseRegisteredAccountBackups} from './backup-registry.mjs';
const TENANT='https://kvjrxcvxwoezajarvtgb.supabase.co';
const ORIGIN='https://edumoney-web.diegoluissantospabon.chatgpt.site';
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v);
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const digest=async text=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));
/** Only the verified owner can purge the account-linked server copy. Never enumerates other backups. */
export async function handleAccountStorageErasure(request,env,config,fetcher=fetch){
 const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(request.method!=='POST')return reply(405,{error:'method'});
 if(request.headers.get('Origin')!==ORIGIN)return reply(403,{error:'origin'});
 const token=request.headers.get('Authorization')??'';
 if(!/^Bearer [A-Za-z0-9._-]{20,8192}$/.test(token))return reply(401,{error:'signin_required'});
 if(!env.BUCKET||!config?.enabled||config.url!==TENANT||!config.publishableKey)return reply(503,{error:'unavailable'});
 try{
  const verified=await fetcher(TENANT+'/auth/v1/user',{headers:{Authorization:token,apikey:config.publishableKey},signal:AbortSignal.timeout(10000)});
  if(!verified.ok)return reply(verified.status===401||verified.status===403?401:503,{error:'verification'});
  const actor=await verified.json();if(!uuid(actor?.id)||!actor.email_confirmed_at||actor.app_metadata?.edumoney_admin!==true||actor.deleted_at||(actor.banned_until&&Date.parse(actor.banned_until)>Date.now()))return reply(403,{error:'owner_required'});
  if(!ownerAssuranceSatisfied(actor,token))return reply(403,{error:'mfa_required'});
  const text=await request.text();if(text.length>1024)return reply(413,{error:'size'});let input;try{input=JSON.parse(text);}catch{return reply(400,{error:'input'});}
  if(!input||Object.keys(input).sort().join(',')!=='confirmation,requestId,userId'||!uuid(input.userId)||!uuid(input.requestId)||input.confirmation!=='BORRAR COPIA VINCULADA '+input.requestId)return reply(400,{error:'confirmation'});
  if(input.userId.toLowerCase()===actor.id.toLowerCase())return reply(409,{error:'protected_owner'});
  const result=await eraseAccountLinkedStorage(env.BUCKET,input.userId,input.requestId);return reply(200,result);
 }catch{return reply(503,{error:'erasure_pending'});}
}
/** Durable journal and revocation markers make retries safe after losing any response. */
export async function eraseAccountLinkedStorage(bucket,userId,requestId){
 if(!uuid(userId)||!uuid(requestId))throw Error('Invalid erasure identity');
 userId=userId.toLowerCase();
 const subject=await digest(userId),marker='erased-accounts/v1/'+subject,journal='account-erasure/v1/'+subject,workspace='email-entry-keys/v1/'+userId;
 // Block workspace generation before inspecting/deleting keys. Markers contain no financial content.
 await bucket.put(marker,'1');
 let stored=await bucket.get(journal),entry=stored?await stored.json():null;
 if(entry&&(!/^[a-f0-9]{64}$/.test(entry.syncHash??'')||entry.version!==1))throw Error('Invalid erasure journal');
 if(!entry){const secret=await bucket.get(workspace);if(secret){const key=await secret.text();if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid workspace key');const hmac=await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g),b=>parseInt(b,16)),{name:'HMAC',hash:'SHA-256'},false,['sign']);const access=hex(await crypto.subtle.sign('HMAC',hmac,new TextEncoder().encode('edumoney-account-sync-v1:'+userId+':access')));entry={version:1,syncHash:await digest(access)};await bucket.put(journal,JSON.stringify(entry));}}
 if(entry){await bucket.put('revoked-sync/v1/'+entry.syncHash,'1');await bucket.put('encrypted-sync/'+entry.syncHash,'',{customMetadata:{deleted:'1'}});const cleared=await bucket.get('encrypted-sync/'+entry.syncHash);if(!cleared||await cleared.text()!=='')throw Error('Remote payload still present');}
 await eraseRegisteredAccountBackups(bucket,userId);
 await bucket.delete(workspace);if(await bucket.get(workspace))throw Error('Workspace key still present');
 return {scope:'account-linked-server-storage',erased:true,unlinkedAndLocalCopiesIncluded:false};
}
