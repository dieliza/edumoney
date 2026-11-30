/** Authorize before reading an image, accessing the managed key, counting usage or calling AI. */
export async function authorizeReceiptRequest(request,env,fetcher=fetch){
 const auth=request.headers.get('Authorization')??'';
 if(!/^Bearer [A-Za-z0-9._-]{20,8192}$/.test(auth))return 401;
 const key=env.EDUMONEY_AUTH_PUBLISHABLE_KEY;
 if(env.EDUMONEY_AUTH_ENABLED!=='true'||env.EDUMONEY_AUTH_TENANT!=='kvjrxcvxwoezajarvtgb'||!/^sb_publishable_[A-Za-z0-9_-]{8,512}$/.test(key??''))return 503;
 const base='https://kvjrxcvxwoezajarvtgb.supabase.co';
 try{
  const headers={apikey:key,Authorization:auth};
  const r=await fetcher(base+'/auth/v1/user',{headers,cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!r.ok)return r.status===401||r.status===403?401:503;
  const user=await r.json();
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(user?.id??'')||!user.email_confirmed_at)return 403;
  const state=await fetcher(base+'/rest/v1/edumoney_account_access?user_id=eq.'+user.id+'&select=status',{headers,cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!state.ok)return 503;
  const rows=await state.json();
  if(!Array.isArray(rows))return 503;
  if(rows.some(row=>row?.status!=='active'))return 403;
  return 200;
 }catch{return 503;}
}
