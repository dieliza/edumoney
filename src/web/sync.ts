import {registerCurrentBackup} from '../modules/privacy/backupRegistryApi';
import {canonicalSyncTables} from './syncIdentity';
import {updateAutoSync} from './autoSyncStatus';
import {syncResponseRevision,normalizeSyncRevision} from './syncRevision';
import {SyncFailure,syncHttpFailure} from './syncErrors';
import {fetchWithTimeout} from '../core/http';
import {deriveAccountPairingCode} from './accountPairing';
import {sha256} from '@noble/hashes/sha2.js';
import {bytesToHex,utf8ToBytes} from '@noble/hashes/utils.js';
import {syncRandom,syncEndpoint} from './syncRuntime';
import { getMoneyStore } from '../modules/money/localStore';
import { BackupStore, validatePayload, type BackupPayload } from '../modules/backup/store';
import { encryptBackup, decryptBackup } from '../modules/backup/cryptoCore';
import { getWebSettings, setWebSettings,updateWebSettings } from './syncSettings';
export type SyncSettings = { code: string; baseHash?: string; etag?: string; automatic?:boolean; accountId?:string; mode?:'account'|'manual'; previousCode?:string; lastConfirmedAt?:number };
export type SyncConflict = { local: BackupPayload; remote: BackupPayload; remoteTag: string; settings: SyncSettings; recovery?:boolean; reviewedCurrentCode?:string|null };
function random() { return Array.from(syncRandom(32), b => b.toString(16).padStart(2, '0')).join(''); }
export function newPairingCode() { return `EDUMONEY1.${random()}.${random()}`; }
export function parsePairingCode(code: string) { const parts = /^EDUMONEY1\.([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(code.trim()); if (!parts) throw Error('Código de enlace no válido. Copia el código completo.'); return { access: parts[1], encryption: parts[2] }; }
export async function syncSettings() { const value=await getWebSettings<SyncSettings|null>();return value?.code?value:undefined; }
export async function connectCode(code: string) { parsePairingCode(code); await setWebSettings({ code: code.trim(),automatic:true,mode:'manual' } satisfies SyncSettings); }
async function digest(payload:BackupPayload){return bytesToHex(sha256(utf8ToBytes(canonicalSyncTables(payload.tables))));}
async function matchesBase(payload:BackupPayload,hash:string,base:string|undefined){return !!base&&(hash===base||bytesToHex(sha256(utf8ToBytes(JSON.stringify(payload.tables))))===base);}

async function storeSyncRevision(settings:SyncSettings,changes:Partial<SyncSettings>){await updateWebSettings<SyncSettings>(current=>current?.code===settings.code?{...current,...changes,lastConfirmedAt:Date.now()}:undefined);}


async function syncRequest(options:RequestInit){try{return await fetchWithTimeout(syncEndpoint(),options);}catch(error){const name=error&&typeof error==='object'&&'name' in error?error.name:undefined;throw new SyncFailure(name==='AbortError'||name==='TimeoutError'?'timeout':'network');}}
async function upload(local: BackupPayload, settings: SyncSettings, remoteTag?: string,automatic=false) {
  if(remoteTag&&!normalizeSyncRevision(remoteTag))throw new SyncFailure('version');
  const keys = parsePairingCode(settings.code);
  const body = await encryptBackup(JSON.stringify(local), keys.encryption, async n => syncRandom(n));
  if (body.length > 16 * 1024 * 1024) throw new SyncFailure('size');
  const active=await syncSettings();if(active?.code!==settings.code||automatic&&active.automatic===false)throw Error('El enlace cambió. No se enviaron los datos.');
  await registerCurrentBackup(keys.access);
  const response = await syncRequest( { method: 'PUT', headers: { Authorization: `Bearer ${keys.access}`, 'Content-Type': 'application/json', ...(remoteTag ? { 'If-Match': normalizeSyncRevision(remoteTag)! } : { 'If-None-Match': '*' }) }, body, cache: 'no-store',keepalive:body.length<60000 });
  if (!response.ok) throw syncHttpFailure(response.status);
  const confirmedTag=syncResponseRevision(response);if(!confirmedTag)throw new SyncFailure('version');
  await storeSyncRevision(settings,{baseHash:await digest(local),etag:confirmedTag});
}
let operations:Promise<unknown>=Promise.resolve();
export type SyncOptions={uploadOnly?:boolean;automatic?:boolean;canReceive?:()=>boolean};
export function synchronize(options:SyncOptions={}):Promise<{message:string;conflict?:SyncConflict;deferred?:boolean}>{const next=operations.then(()=>performSync(options));operations=next.catch(()=>{});return next.then(result=>{if(!options.automatic)updateAutoSync({state:result.conflict?'conflict':result.deferred?'waiting':'saved',message:result.message,...(!result.conflict&&!result.deferred?{lastSuccess:Date.now()}: {})});return result;});}
async function performSync(options:SyncOptions): Promise<{ message: string; conflict?: SyncConflict;deferred?:boolean }> {
  const settings = await syncSettings(); if (!settings) throw Error('Enlaza primero tus dispositivos.');
  const keys = parsePairingCode(settings.code); const store = new BackupStore(await getMoneyStore()); const local = await store.snapshot();
  const known=normalizeSyncRevision(settings.etag??'');
  const response = await syncRequest( { headers: { Authorization: `Bearer ${keys.access}`, ...(known&&settings.baseHash?{'If-None-Match':known}:{}) }, cache: 'no-store' });
  if(response.status===304){if(!known||!settings.baseHash)throw new SyncFailure('version');if(!await matchesBase(local,await digest(local),settings.baseHash))await upload(local,settings,known,options.automatic);return {message:'Tus dispositivos están actualizados.'};}
  if (response.status === 404) { await upload(local, settings,undefined,options.automatic); return { message: 'Copia cifrada enviada. Puedes enlazar el otro dispositivo con tu código privado.' }; }
  if (response.status === 410) throw Error('Este enlace fue eliminado. Crea uno nuevo para volver a sincronizar.');
  if (!response.ok) throw syncHttpFailure(response.status);
  const tag = syncResponseRevision(response); if (!tag) throw new SyncFailure('version');
  const remote: unknown = JSON.parse(await decryptBackup(await response.text(), keys.encryption)); validatePayload(remote);
  const active=await syncSettings();if(active?.code!==settings.code||options.automatic&&active.automatic===false)return {deferred:true,message:'El enlace cambió; no se reemplazaron datos.'};
  const localHash = await digest(local), remoteHash = await digest(remote);
  if (localHash === remoteHash) { await storeSyncRevision(settings,{baseHash:localHash,etag:tag}); return { message: 'Ambos dispositivos tienen los mismos registros.' }; }
  if (await matchesBase(remote,remoteHash,settings.baseHash)) { await upload(local, settings, tag,options.automatic); return { message: 'Tus cambios se enviaron cifrados. Sincroniza el otro dispositivo para recibirlos.' }; }
  if (!options.uploadOnly && await matchesBase(local,localHash,settings.baseHash)) { if(options.automatic&&remote.schema!==local.schema)return {message:'La copia requiere revisar su versión.',conflict:{local,remote,remoteTag:tag,settings}};if(options.automatic&&options.canReceive?.()===false)return {deferred:true,message:'Cambios recibidos pendientes: termina la edición para actualizar.'};const current=await syncSettings();if(current?.code!==settings.code||options.automatic&&current.automatic===false)return {deferred:true,message:'El enlace cambió; no se reemplazaron datos.'};if(options.automatic&&options.canReceive?.()===false)return {deferred:true,message:'Actualización pendiente mientras editas.'};try{if(options.automatic&&options.canReceive)await store.restore(remote,'RESTAURAR',JSON.stringify(local.tables),options.canReceive);else await store.restore(remote,'RESTAURAR',JSON.stringify(local.tables));}catch(error){if(error&&typeof error==='object'&&'code' in error&&error.code==='SYNC_RECEIVE_DEFERRED')return {deferred:true,message:'Actualización pendiente mientras editas. Se conservan los cambios locales.'};throw error;} await storeSyncRevision(settings,{baseHash:remoteHash,etag:tag}); return { message: 'Recibiste los cambios del otro dispositivo. Tus registros ya están actualizados.' }; }
  return { message: 'Revisa antes de continuar: hay datos distintos o este es el primer enlace. Ninguna copia se reemplazó.', conflict: { local, remote, remoteTag: tag, settings } };
}
/** Review an explicitly supplied recovery code without changing the active link or records. */
export async function reviewRecovery(code:string):Promise<SyncConflict>{
  const keys=parsePairingCode(code),currentCode=(await syncSettings())?.code??null;
  const response=await syncRequest({headers:{Authorization:`Bearer ${keys.access}`},cache:'no-store'});
  if(response.status===404)throw Error('No hay una copia guardada en ese código. Sincroniza primero el dispositivo de origen y vuelve a revisarlo.');
  if(response.status===410)throw Error('Ese enlace fue eliminado. Conserva tus registros y crea un enlace nuevo desde el dispositivo que tenga la copia.');
  if(!response.ok)throw syncHttpFailure(response.status);
  const remoteTag=syncResponseRevision(response);if(!remoteTag)throw new SyncFailure('version');
  const remote:unknown=JSON.parse(await decryptBackup(await response.text(),keys.encryption));validatePayload(remote);
  const local=await new BackupStore(await getMoneyStore()).snapshot(),active=await syncSettings();
  if((active?.code??null)!==currentCode)throw Error('El enlace cambió. Vuelve a revisar las copias; no se reemplazó nada.');
  return {local,remote,remoteTag,settings:{code:code.trim(),automatic:active?.automatic!==false,mode:'manual'},recovery:true,reviewedCurrentCode:currentCode};
}
function sameReviewedLink(active:SyncSettings|undefined,conflict:SyncConflict){return conflict.recovery?(active?.code??null)===(conflict.reviewedCurrentCode??null):active?.code===conflict.settings.code;}
export async function resolveSync(conflict: SyncConflict, choice: 'local' | 'remote', confirmation: string) {
  if (confirmation !== 'REEMPLAZAR') throw Error('Escribe REEMPLAZAR para confirmar la copia elegida.');
  if(conflict.recovery&&choice!=='remote')throw Error('La recuperación permite recibir la copia revisada, no sobrescribirla.');
  const active=await syncSettings();if(!sameReviewedLink(active,conflict))throw Error('El enlace cambió. Vuelve a revisar las copias antes de elegir; no se reemplazó nada.');
  const store = new BackupStore(await getMoneyStore());
  if (JSON.stringify((await store.snapshot()).tables) !== JSON.stringify(conflict.local.tables)) throw Error('Los registros locales cambiaron. Vuelve a sincronizar antes de elegir.');
  if (choice === 'local') { await upload(conflict.local, conflict.settings, conflict.remoteTag);updateAutoSync({state:'saved',message:'La copia que elegiste se sincronizó.',lastSuccess:Date.now()}); return 'Copia local enviada cifrada; se conservó la versión que elegiste.'; }
  const keys = parsePairingCode(conflict.settings.code);
  const response = await syncRequest( { headers: { Authorization: `Bearer ${keys.access}` }, cache: 'no-store' });
  if (!response.ok || syncResponseRevision(response) !== normalizeSyncRevision(conflict.remoteTag)) throw Error('La copia remota cambió. Vuelve a sincronizar para revisarla.');
  const current=await syncSettings();if(!sameReviewedLink(current,conflict))throw Error('El enlace cambió durante la revisión; no se reemplazó nada.');
  await store.restore(conflict.remote, 'RESTAURAR', JSON.stringify(conflict.local.tables));
  const revision={baseHash:await digest(conflict.remote),etag:conflict.remoteTag,lastConfirmedAt:Date.now()};
  if(conflict.recovery)await setWebSettings({...conflict.settings,...revision});
  else await storeSyncRevision(conflict.settings,revision);
  updateAutoSync({state:'saved',message:'La copia que elegiste se sincronizó.',lastSuccess:Date.now()});
  return 'Copia del otro dispositivo recibida. Los datos locales se reemplazaron según tu elección.';
}
export async function disconnectSync() { await setWebSettings({automatic:false}); }
export async function deleteRemoteCopy(confirmation: string) {
  if (confirmation !== 'ELIMINAR') throw Error('Escribe ELIMINAR para borrar la copia del servidor.');
  const settings = await syncSettings(); if (!settings) return;
  const keys = parsePairingCode(settings.code); const headers = { Authorization: `Bearer ${keys.access}` };
  const response = await syncRequest( { headers, cache: 'no-store' });
  if (response.status !== 404 && response.status !== 410) {
    const tag = syncResponseRevision(response); if (!response.ok || !tag) throw Error('No se pudo verificar la copia remota.');
    const deleted = await syncRequest( { method: 'DELETE', headers: { ...headers, 'If-Match': tag }, cache: 'no-store' });
    if (!deleted.ok) throw Error('La copia remota cambió o no se pudo eliminar. Vuelve a revisarla.');
  }
  await disconnectSync();
}

/** Fresh vaults get independent random access/encryption keys, never a shared user code. */
export async function ensureAutomaticSync(){let enabled=true;await updateWebSettings<SyncSettings>(value=>{if(value?.automatic===false){enabled=false;return undefined;}if(value?.code)return undefined;return {code:newPairingCode(),automatic:true};});return enabled;}

/** Verified account workspace secret; never derive access from email or password alone. */
export const accountPairingCode=deriveAccountPairingCode;
export function configureAccountSync(accountId:string,key:string,fresh=false):Promise<void>{
 const operation=operations.then(async()=>{const code=await accountPairingCode(accountId,key),current=await syncSettings();if(current?.automatic===false||current?.mode==='manual'||current?.code===code)return;
 const baseHash=fresh?await digest(await new BackupStore(await getMoneyStore()).snapshot()):undefined;
 await updateWebSettings<SyncSettings>(latest=>{if(latest?.automatic===false||latest?.mode==='manual'||latest?.code!==current?.code)return undefined;return {code,accountId,mode:'account',automatic:true,...(baseHash?{baseHash}:{}),...(current?.code?{previousCode:current.code}:{})};});
 });operations=operation.catch(()=>{});return operation;
}

/** An explicitly created replacement link remains manual, including after revoking an older backup. */
export async function activateBackup(){await updateWebSettings<SyncSettings>(current=>{if(!current?.code)return {code:newPairingCode(),automatic:true,mode:'manual'};if(current.automatic===false)return {...current,automatic:true};});}
