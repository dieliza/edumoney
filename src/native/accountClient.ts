/** Native account transport: public configuration only, passwords/tokens never persisted. */
export const ACCOUNT_ORIGIN='https://edumoney-web.diegoluissantospabon.chatgpt.site';
const tenant='https://kvjrxcvxwoezajarvtgb.supabase.co';
export type NativeUser={id:string;email:string;email_confirmed_at:string};
type Session={access_token:string;refresh_token:string;expires_at:number;user:NativeUser};
type Config={url:string;publishableKey:string};
type Fetcher=(url:string,options?:RequestInit)=>Promise<Response>;
export function createNativeAccountClient(fetcher:Fetcher){
 let session:Session|undefined,generation=0,configuration:Promise<Config>|undefined,refreshing:{generation:number;promise:Promise<void>}|undefined;
 async function response<T>(url:string,options:RequestInit,consume:(r:Response)=>Promise<T>):Promise<T>{
  const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
  const timeout=new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('La conexión tardó demasiado. Tus registros se conservan.'));},15000);});
  try{return await Promise.race([(async()=>consume(await fetcher(url,{...options,signal:controller.signal})))(),timeout]);}finally{clearTimeout(timer);}
 }

 async function config(){if(!configuration)configuration=(async()=>{const raw=await response(ACCOUNT_ORIGIN+'/account/config.mjs',{cache:'no-store'},async r=>{if(!r.ok)throw Error('El acceso no está disponible. Conserva tus datos y vuelve a intentarlo.');return r.text();});if(raw.length>4096)throw Error('Configuración de acceso no válida.');const match=/^export default (\{[\s\S]*\});?$/.exec(raw.trim());if(!match)throw Error('Configuración de acceso no válida.');const value=JSON.parse(match[1]);if(value.enabled!==true||value.projectRef!=='kvjrxcvxwoezajarvtgb'||value.url!==tenant||!/^sb_publishable_[A-Za-z0-9_-]{8,512}$/.test(value.publishableKey??''))throw Error('El acceso todavía no está disponible.');return {url:tenant,publishableKey:value.publishableKey};})().catch(e=>{configuration=undefined;throw e;});return configuration;}
 async function request(path:string,body?:object,token?:string){const c=await config();return response(c.url+'/auth/v1/'+path,{method:body?'POST':'GET',headers:{apikey:c.publishableKey,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store'},async r=>{const value=await r.json().catch(()=>null);if(!r.ok)throw Error('No se pudo verificar el acceso. Revisa tu correo, contraseña y conexión.');return value;});}
 function parseSession(data:unknown):Session{const v=data as Partial<Session>&{expires_in?:number};if(!v||typeof v.access_token!=='string'||!/^[A-Za-z0-9._-]{20,8192}$/.test(v.access_token)||typeof v.refresh_token!=='string'||!v.refresh_token||v.refresh_token.length>8192||!v.user?.email_confirmed_at||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v.user.id)||typeof v.user.email!=='string')throw Error('Confirma tu correo antes de entrar.');const expiry=typeof v.expires_at==='number'?v.expires_at:Date.now()/1000+Number(v.expires_in);if(!Number.isFinite(expiry)||expiry<=Date.now()/1000)throw Error('La sesión venció. Vuelve a entrar.');return {...v,expires_at:expiry} as Session;}
 async function verify(value:Session){const user=await request('user',undefined,value.access_token);if(user?.id!==value.user.id||!user.email_confirmed_at)throw Error('No pudimos confirmar la cuenta.');return user as NativeUser;}
 async function authorization(){if(!session)throw Error('Inicia sesión para usar el lector de fotos.');const expected=generation;
  if(session.expires_at*1000<Date.now()+60000){
   if(!refreshing||refreshing.generation!==expected){const previous=session;const slot={generation:expected,promise:Promise.resolve()};slot.promise=(async()=>{const next=parseSession(await request('token?grant_type=refresh_token',{refresh_token:previous.refresh_token}));if(next.user.id!==previous.user.id)throw Error('La sesión no corresponde a tu cuenta.');await verify(next);if(generation!==expected)throw Error('La sesión cambió.');session=next;})().finally(()=>{if(refreshing===slot)refreshing=undefined;});refreshing=slot;}
   try{await refreshing.promise;}catch(e){if(generation===expected)session=undefined;throw e;}
  }
  if(generation!==expected||!session)throw Error('La sesión cambió. Vuelve a entrar.');return {Authorization:'Bearer '+session.access_token};
 }
 return {
  async signin(email:string,password:string){const address=email.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)||address.length>254||!password||password.length>128)throw Error('Escribe tu correo y contraseña.');const expected=++generation;session=undefined;const next=parseSession(await request('token?grant_type=password',{email:address,password}));await verify(next);if(generation!==expected)throw Error('La sesión cambió.');session=next;return {...next.user};},
  async workspaceKey(){const expected=generation,headers=await authorization(),userId=session!.user.id;const key=await response(ACCOUNT_ORIGIN+'/api/email-workspace',{method:'POST',headers:{...headers,Origin:ACCOUNT_ORIGIN},cache:'no-store'},async r=>{if(!r.ok)throw Error('No pudimos verificar el espacio de tu cuenta. Tus registros se conservan.');return r.text();});if(!/^[a-f0-9]{64}$/.test(key)||expected!==generation||session?.user.id!==userId)throw Error('La sesión cambió o la respuesta no es válida.');return key;},
  authorization,
  identity:()=>session?{id:session.user.id,email:session.user.email}:null,
  async signup(email:string,password:string,repeat:string){const address=email.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)||address.length>254||password.length<12||password.length>128||password!==repeat)throw Error('Usa un correo válido y la misma contraseña, de 12 a 128 caracteres.');await request('signup?redirect_to='+encodeURIComponent(ACCOUNT_ORIGIN+'/'),{email:address,password});return 'Confirma el correo mediante el enlace recibido. Después vuelve a esta app e inicia sesión.';},
  async recover(email:string){const address=email.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)||address.length>254)throw Error('Escribe el correo de tu cuenta.');await request('recover?redirect_to='+encodeURIComponent(ACCOUNT_ORIGIN+'/'),{email:address});return 'Si existe esa cuenta, recibirás un enlace. Completa la recuperación en la web y vuelve a entrar aquí.';},
  lock(){generation++;session=undefined;refreshing=undefined;},
 };
}
