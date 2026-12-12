import * as vault from './vault';
import {configureAccountSync,synchronize} from './sync';
import {hasBiometric,unlockBiometric} from './biometrics';
let clientPromise,identity=null,localOnly=false;
const ORIGIN='https://edumoney-web.diegoluissantospabon.chatgpt.site';
const safeEmail=email=>email.trim().toLowerCase();
const validEmail=email=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&email.length<=254;
const base64=raw=>btoa(String.fromCharCode(...new Uint8Array(raw)));
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function client(){
 if(!clientPromise)clientPromise=(async()=>{const configPath='/account/config.mjs',sdkPath='/account/supabase-sdk.mjs';const {default:c}=await import(/* @metro-ignore */ configPath);if(c.enabled!==true||c.projectRef!=='kvjrxcvxwoezajarvtgb'||c.url!=='https://kvjrxcvxwoezajarvtgb.supabase.co')throw Error('El acceso de cuentas todavía no está disponible. Conserva tus datos.');const {createClient}=await import(/* @metro-ignore */ sdkPath);return createClient(c.url,c.publishableKey,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'edumoney-required-account-memory'}});})();return clientPromise;
}
async function checked(promise){const result=await promise;if(result.error)throw Error('No se pudo completar. Revisa el correo, la contraseña y la conexión.');return result.data;}
async function verified(token){const data=await checked((await client()).auth.getUser(token));if(!data?.user?.id||!data.user.email_confirmed_at)throw Error('Confirma primero tu correo electrónico.');return data.user;}
async function emailHash(email){const value=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(safeEmail(email)));return Array.from(new Uint8Array(value),n=>n.toString(16).padStart(2,'0')).join('');}
/** Bound both the request and its response body. Never retry a mutation here. */
async function accountResponse(path,options,consume,timeoutMs=15000){
 const controller=new AbortController();let timer;
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error('La conexión tardó demasiado. Tus registros se conservan. Revisa la conexión y vuelve a intentarlo.'));controller.abort();},timeoutMs);});
 try{return await Promise.race([(async()=>consume(await fetch(path,{...options,signal:controller.signal})))(),deadline]);}
 finally{clearTimeout(timer);}
}
async function workspaceKey(){
 const data=await checked((await client()).auth.getSession());if(!data?.session?.access_token)throw Error('Inicia sesión con tu correo verificado.');
 const user=await verified(data.session.access_token),binding=await vault.readWebAccountBinding();if(binding&&binding.userId!==user.id)throw Error('Estos registros están vinculados a otra cuenta.');
 const key=await accountResponse('/api/email-workspace',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'},async result=>{if(!result.ok)throw Error('No pudimos abrir la protección de tu cuenta. Conserva tus datos e inténtalo más tarde.');return result.text();});
 if(!/^[a-f0-9]{64}$/.test(key))throw Error('La respuesta de protección no es válida.');return {user,key};
}
async function wrappingKey(password,salt){const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function enroll(user,key,password,fresh=false){
 await vault.verifyWebPassword(key);const fingerprint=await vault.webVaultFingerprint(),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const aad=new TextEncoder().encode(`edumoney-offline-account-v1:${user.id}:${fingerprint}`),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},await wrappingKey(password,salt),new TextEncoder().encode(key));
 await vault.writeWebAccountBinding({version:1,userId:user.id,emailHash:await emailHash(user.email),fingerprint,offline:{salt:base64(salt),iv:base64(iv),ciphertext:base64(cipher)}});
 try{localStorage.setItem('edu-email-owner',user.id);localStorage.removeItem('edu-recovery-unlinked-v1');sessionStorage.removeItem('edu-email-once');}catch{/* Binding in IndexedDB remains authoritative for this client. */}
 await configureAccountSync(user.id,key,fresh);
 if(fresh){try{await synchronize({automatic:true,canReceive:()=>true});}catch{/* Keep access available; the sync host retries without replacing local edits. */}}
 identity={id:user.id,email:user.email,admin:user.app_metadata?.edumoney_admin===true};localOnly=false;
}
function workspaceMismatch(message){return Object.assign(Error(message),{code:'ACCOUNT_WORKSPACE_MISMATCH'});}
async function ensureOwner(user){const binding=await vault.readWebAccountBinding();if(binding&&binding.userId!==user.id)throw workspaceMismatch('Este navegador contiene registros vinculados a otra cuenta. No se cambiaron los datos.');
 let previous;try{previous=localStorage.getItem('edu-email-owner');}catch{}if(previous&&previous!==user.id)throw workspaceMismatch('Este navegador ya tiene registros de otra cuenta. No se cambiaron los datos.');return binding;}
async function signupAccountFlow(email,password,repeat){email=safeEmail(email);if(!validEmail(email)||password.length<12||password.length>128||password!==repeat)throw Error('Escribe un correo válido y la misma contraseña dos veces, de 12 a 128 caracteres.');await checked((await client()).auth.signUp({email,password,options:{emailRedirectTo:ORIGIN+'/'}}));await (await client()).auth.signOut({scope:'local'});identity=null;return 'Revisa tu correo para confirmar tu cuenta. Después inicia sesión con ese correo y contraseña.';}
async function signinAccountFlow(email,password){
 email=safeEmail(email);if(!validEmail(email)||!password)throw Error('Escribe tu correo y contraseña.');const binding=await vault.readWebAccountBinding();
 if(typeof navigator!=='undefined'&&navigator.onLine===false&&binding?.offline){
  if(binding.emailHash!==await emailHash(email)||binding.fingerprint!==await vault.webVaultFingerprint())throw Error('Conéctate para verificar esta cuenta.');
  const aad=new TextEncoder().encode(`edumoney-offline-account-v1:${binding.userId}:${binding.fingerprint}`);let plain;try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(binding.offline.iv),additionalData:aad},await wrappingKey(password,bytes(binding.offline.salt)),bytes(binding.offline.ciphertext));}catch{throw Error('No pudimos abrir el acceso sin conexión. Revisa la contraseña o conéctate para recuperar la cuenta.');}
  await vault.unlockWebVault(new TextDecoder().decode(plain));identity={id:binding.userId,email};localOnly=true;return {ready:true,localOnly:true};
 }
 await checked((await client()).auth.signInWithPassword({email,password}));const user=await verified();return openAccountRecords(user,password);
}
async function openAccountRecords(user,password){
 try{await ensureOwner(user);}catch(error){if(error?.code==='ACCOUNT_WORKSPACE_MISMATCH')return newRecoveredWorkspace(user,password);throw error;}
 const scoped=await workspaceKey();if(scoped.user.id!==user.id)throw Error('La sesión cambió. Vuelve a iniciar sesión.');const key=scoped.key;
 if(!await vault.hasWebVault()){await vault.unlockWebVault(key);await enroll(user,key,password,true);return {ready:true};}
 if(vault.isWebVaultUnlocked()){
  try{await vault.verifyWebPassword(key);}catch{await vault.changeUnlockedWebPassword(key);}await enroll(user,key,password);return {ready:true};
 }
 try{await vault.unlockWebVault(key);}catch(error){
  if(!(error instanceof Error)||!error.message.startsWith('Contraseña incorrecta'))throw error;
  // The current verified account password may already open older records; try it without another prompt.
  try{await vault.unlockWebVault(password);await vault.changeUnlockedWebPassword(key);await enroll(user,key,password);return {ready:true};}catch(previous){if(!(previous instanceof Error)||!previous.message.startsWith('Contraseña incorrecta'))throw previous;}
  try{if(await hasBiometric()){await unlockBiometric();await vault.changeUnlockedWebPassword(key);await enroll(user,key,password);return {ready:true};}}catch{/* Keep the earlier copy intact if device verification cannot open it. */}
  return newRecoveredWorkspace(user,password);
 }
 await enroll(user,key,password);return {ready:true};
}

async function newRecoveredWorkspace(user,password){
 await vault.selectRecoveredWebWorkspace(user.id);
 const fresh=!await vault.hasWebVault();
 const scoped=await workspaceKey();if(scoped.user.id!==user.id)throw Error('La sesión cambió. Vuelve a entrar con tu contraseña nueva.');
 if(!vault.isWebVaultUnlocked())await vault.unlockWebVault(scoped.key);
 await enroll(user,scoped.key,password,fresh);await vault.persistRecoveredWebWorkspace(user.id);
 return {ready:true,previousRecordsPreserved:true};
}
async function linkLegacyAccountFlow(previous,password){const {user,key}=await workspaceKey();await ensureOwner(user);if(!vault.isWebVaultUnlocked())await vault.unlockWebVault(previous);await vault.changeUnlockedWebPassword(key);await enroll(user,key,password);return {ready:true};}
async function linkLegacyWithBiometricFlow(password){const {user,key}=await workspaceKey();await ensureOwner(user);if(!vault.isWebVaultUnlocked())await unlockBiometric();await vault.changeUnlockedWebPassword(key);await enroll(user,key,password);return {ready:true};}
async function requestAccountRecoveryFlow(email){email=safeEmail(email);if(!validEmail(email))throw Error('Escribe el correo de tu cuenta.');await checked((await client()).auth.resetPasswordForEmail(email,{redirectTo:ORIGIN+'/'}));return 'Si existe una cuenta con ese correo, recibirás un enlace para crear una contraseña nueva.';}
export async function biometricAccountAvailable(){const binding=await vault.readWebAccountBinding();return !!binding&&binding.fingerprint===await vault.webVaultFingerprint()&&await hasBiometric();}
export async function legacyBiometricAvailable(){return hasBiometric();}
async function signinAccountWithBiometricFlow(){const binding=await vault.readWebAccountBinding();if(!binding||binding.fingerprint!==await vault.webVaultFingerprint())throw Error('Primero vincula tu correo entrando con tu contraseña.');await unlockBiometric();identity={id:binding.userId,email:''};localOnly=true;return {ready:true,localOnly:true};}
async function confirmedWorkspaceKeyFlow(password){
 const binding=await vault.readWebAccountBinding();if(!binding)return password;const email=identity?.email;if(!email)throw Error('Vuelve a entrar con tu correo y contraseña antes de cambiar la seguridad.');
 await checked((await client()).auth.signInWithPassword({email,password}));const {user,key}=await workspaceKey();if(user.id!==binding.userId)throw Error('La cuenta no corresponde a estos registros.');await vault.verifyWebPassword(key);return key;
}
async function changeAccountPasswordFlow(current,password,repeat){
 if(password!==repeat||password.length<12||password.length>128)throw Error('Las contraseñas deben coincidir y tener entre 12 y 128 caracteres.');const key=await confirmedWorkspaceKeyFlow(current),binding=await vault.readWebAccountBinding();if(!binding)throw Error('Vincula primero tu correo para activar la recuperación.');
 const user=await verified();await checked((await client()).auth.updateUser({password}));try{await enroll(user,key,password);}catch{throw Error('La contraseña de cuenta cambió. Conéctate e inicia sesión con la nueva para completar el acceso sin conexión; tus registros se conservan.');}localOnly=false;
}
export function accountIdentity(){return identity?{...identity,localOnly}:null;}
async function requestEmailAccountLinkFlow(email){email=safeEmail(email);if(!validEmail(email))throw Error('Escribe el correo de tu cuenta.');const entryPath='/account/email-entry.mjs';const entry=await import(/* @metro-ignore */ entryPath);await entry.send(email);return 'Revisa tu correo y abre el enlace en este mismo navegador.';}
async function consumeEmailAccountEntryFlow(){
 let raw;try{raw=sessionStorage.getItem('edu-email-once');sessionStorage.removeItem('edu-email-once');}catch{return false;}if(!raw||raw.length>4096)return false;
 let entry;try{entry=JSON.parse(raw);}catch{return false;}const binding=await vault.readWebAccountBinding();
 if(!binding||entry.id!==binding.userId||!Number.isFinite(entry.until)||entry.until<Date.now()||entry.until>Date.now()+600000||!/^[a-f0-9]{64}$/.test(entry.key??'')||binding.fingerprint!==await vault.webVaultFingerprint())return false;
 await vault.unlockWebVault(entry.key);identity={id:binding.userId,email:''};localOnly=true;return true;
}

let accountOperation=false;
async function exclusiveAccount(task){if(accountOperation)throw Error('Espera a que termine la solicitud de cuenta.');accountOperation=true;try{return await task();}finally{accountOperation=false;}}
export function signupAccount(...args){return exclusiveAccount(()=>signupAccountFlow(...args));}
export function signinAccount(...args){return exclusiveAccount(()=>signinAccountFlow(...args));}
export function linkLegacyAccount(...args){return exclusiveAccount(()=>linkLegacyAccountFlow(...args));}
export function linkLegacyWithBiometric(...args){return exclusiveAccount(()=>linkLegacyWithBiometricFlow(...args));}
export function requestAccountRecovery(...args){return exclusiveAccount(()=>requestAccountRecoveryFlow(...args));}
export function signinAccountWithBiometric(...args){return exclusiveAccount(()=>signinAccountWithBiometricFlow(...args));}
export function confirmedWorkspaceKey(...args){return exclusiveAccount(()=>confirmedWorkspaceKeyFlow(...args));}
export function changeAccountPassword(...args){return exclusiveAccount(()=>changeAccountPasswordFlow(...args));}
export function requestEmailAccountLink(...args){return exclusiveAccount(()=>requestEmailAccountLinkFlow(...args));}
export function consumeEmailAccountEntry(...args){return exclusiveAccount(()=>consumeEmailAccountEntryFlow(...args));}
export async function accountEnrollmentKnown(){return !!await vault.readWebAccountBinding();}

export function adminAction(action,payload={}){return exclusiveAccount(async()=>{
 const session=await checked((await client()).auth.getSession());if(!session?.session?.access_token)throw Error('Vuelve a entrar con tu correo y contraseña para administrar.');
 const user=await verified(session.session.access_token);if(user.app_metadata?.edumoney_admin!==true)throw Error('Acceso reservado a la cuenta administradora.');
 const result=await accountResponse('https://kvjrxcvxwoezajarvtgb.supabase.co/functions/v1/edumoney-admin-users',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.session.access_token},body:JSON.stringify({...payload,action}),cache:'no-store'},async r=>({ok:r.ok,data:await r.json()}));
 const data=result.data;if(!result.ok)throw Error(data.error??'No se pudo completar la administración.');return data;
});}

let accountLinkPromise,lastCapturedLink='',recoveryVerified=false;
export function beginAccountLink(){
 let hash='',pending=null;
 if(typeof location!=='undefined'){
  hash=location.hash;
  if(hash)history.replaceState(null,'',location.pathname+location.search);
  try{const raw=sessionStorage.getItem('edu-account-link-v2');sessionStorage.removeItem('edu-account-link-v2');if(raw&&raw.length<4096)pending=JSON.parse(raw);}catch{/* Invalid transport state never authorizes a session. */}
  if(!hash&&pending){if(!Number.isFinite(pending.until)||pending.until<Date.now()||pending.until>Date.now()+600000)hash='#invalid';else hash=typeof pending.hash==='string'?pending.hash:'#invalid';}
 }
 if(hash&&hash!==lastCapturedLink){accountLinkPromise=undefined;lastCapturedLink=hash;}
 if(accountLinkPromise)return accountLinkPromise;
 accountLinkPromise=exclusiveAccount(async()=>{
  if(!hash)return null;const q=new URLSearchParams(hash.slice(1));const type=q.get('type'),token=q.get('token_hash');
  if([...q.keys()].length!==2||!['email','signup','recovery'].includes(type)||!/^[A-Za-z0-9_-]{20,512}$/.test(token??''))throw Error('El enlace está incompleto o venció. Solicita uno nuevo.');
  recoveryVerified=false;
  const data=await checked((await client()).auth.verifyOtp({token_hash:token,type}));if(!data?.user?.id||!data.user.email_confirmed_at)throw Error('El enlace venció. Solicita uno nuevo.');
  recoveryVerified=type==='recovery';return{recovery:recoveryVerified,email:data.user.email??''};
 });return accountLinkPromise;
}
export function finishAccountRecovery(password,repeat){return exclusiveAccount(async()=>{
 if(!recoveryVerified)throw Error('Abre el enlace de recuperación que recibiste.');
 if(password!==repeat||password.length<12||password.length>128)throw Error('Las contraseñas deben coincidir y tener entre 12 y 128 caracteres.');
 const user=await verified();await checked((await client()).auth.updateUser({password}));recoveryVerified=false;
 return openAccountRecords(user,password);
});}

export async function taxRuleRequest(body){const session=await checked((await client()).auth.getSession());const token=session?.session?.access_token;if(!token)throw Error('Inicia sesión para solicitar la investigación.');const r=await fetch('/api/tax-rules/research',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});if(!r.ok)throw Error('La investigación está pendiente. Vuelve a intentarlo cuando haya conexión.');return r.json();}

/** Cloud reads use the existing in-memory Supabase session, never an API key from the user. */
export async function receiptReaderAuthorization(){
 const session=await checked((await client()).auth.getSession());const value=session?.session;
 if(!identity||localOnly||!value?.access_token||value.user?.id!==identity.id)throw Error('Inicia sesión con tu correo y contraseña de EduMoney para usar el lector de fotos. Tus datos se conservan.');
 return {Authorization:'Bearer '+value.access_token};
}

export async function commerceRequest(path,body){
 if(!['access','checkout','restore'].includes(path))throw Error('Solicitud comercial no válida.');
 const headers=await receiptReaderAuthorization(),r=await accountResponse('/api/commerce/'+path,{method:body?'POST':'GET',headers:{...headers,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'},async response=>({ok:response.ok,data:await response.json()}));const data=r.data;if(!r.ok)throw Error(data.error==='sales_pending'?'Las ventas todavía no están activadas.':data.error==='already_owned'?'Esta cuenta ya tiene ese acceso.':'No pudimos confirmar la compra. Revisa antes de intentar de nuevo.');return data;
}

/** Owner-only TOTP setup and per-session verification. The secret is never persisted by EduMoney. */
export async function ownerMfaCommand(action,params={}){return exclusiveAccount(async()=>{
 const before=identity?.id;if(!before||localOnly)throw Error('Inicia sesión con conexión.');const user=await verified();if(user.id!==before||user.app_metadata?.edumoney_admin!==true)throw Error('Acceso exclusivo del propietario.');const auth=(await client()).auth;
 let result;
 if(action==='status'){const data=await checked(auth.mfa.listFactors()),assurance=await checked(auth.mfa.getAuthenticatorAssuranceLevel());result={factors:(data.all??data.totp??[]).filter(f=>f.factor_type==='totp').map(f=>({id:f.id,status:f.status})),aal:assurance.currentLevel};}
 else if(action==='enroll'){const current=await checked(auth.mfa.listFactors());if(current.totp?.some(f=>f.status==='verified'))throw Error('Ya tienes un autenticador verificado. Verifica esta sesión.');const data=await checked(auth.mfa.enroll({factorType:'totp',friendlyName:'EduMoney propietario'}));result={id:data.id,secret:data.totp.secret};}
 else if(action==='verify'){if(!/^[a-f0-9-]{36}$/i.test(params.id??'')||!/^\d{6}$/.test(params.code??''))throw Error('Escribe los seis dígitos del autenticador.');const challenge=await checked(auth.mfa.challenge({factorId:params.id}));await checked(auth.mfa.verify({factorId:params.id,challengeId:challenge.id,code:params.code}));result={verified:true};}
 else if(action==='cancel'){const current=await checked(auth.mfa.listFactors());if(!current.all?.some(f=>f.id===params.id&&f.status==='unverified'))throw Error('Solo se puede cancelar una configuración sin verificar.');await checked(auth.mfa.unenroll({factorId:params.id}));result={cancelled:true};}
 else throw Error('Acción no válida.');
 if(identity?.id!==before||localOnly)throw Error('La sesión cambió.');return result;
});}
