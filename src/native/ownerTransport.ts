import * as SecureStore from 'expo-secure-store';
import {syncRandom} from '../web/syncRuntime.native';
import {sha256} from '@noble/hashes/sha2.js';
import {bytesToHex,utf8ToBytes} from '@noble/hashes/utils.js';
import {fetchWithTimeout} from '../core/http';
import {ACCOUNT_ORIGIN} from './accountClient';
import {nativeAccountAuthorization,nativeAccountContext,nativeAccountIdentity} from './accountSession';
import type {AdminResult} from '../web/accountService';
const key='edumoney.native-owner-device.v1';let pending:Promise<string>|undefined;
/** A new identifier confers no authority. The existing server must authorize this device. */
export function getOrCreateEducationDevice(){if(!pending)pending=(async()=>{const saved=await SecureStore.getItemAsync(key);if(saved){if(!/^[a-f0-9]{64}$/.test(saved))throw Error('Identificador de dispositivo no válido.');return saved;}const token=bytesToHex(syncRandom(32));await SecureStore.setItemAsync(key,token,{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY});return token;})().catch(e=>{pending=undefined;throw e;});return pending;}
export async function ownerDeviceAccess(){const token=await getOrCreateEducationDevice();return{id:bytesToHex(sha256(utf8ToBytes(token))),headers:{Authorization:'Bearer edumoney-device.'+token}};}
export async function getWebAnthropicKey():Promise<string|null>{return null;}
export function ownerFetch(path:string,options:RequestInit={}){if(!['/api/receipt-service/admin','/api/education/admin','/api/tax-rules/admin'].includes(path))throw Error('Ruta administrativa no válida.');return fetchWithTimeout(ACCOUNT_ORIGIN+path,{...options,headers:{...options.headers,Origin:ACCOUNT_ORIGIN},cache:'no-store'},path==='/api/education/admin'?110000:25000);}
export async function adminAction(action:string,payload:Record<string,unknown>={}):Promise<AdminResult>{const actor=nativeAccountIdentity(),before=nativeAccountContext();if(!actor?.admin||!before)throw Error('Acceso exclusivo del propietario.');if(!['list','reset','verify','suspend','reactivate','delete'].includes(action))throw Error('Acción no válida.');const headers=await nativeAccountAuthorization();if(nativeAccountContext()?.revision!==before.revision)throw Error('La sesión cambió.');const response=await fetchWithTimeout('https://kvjrxcvxwoezajarvtgb.supabase.co/functions/v1/edumoney-admin-users',{method:'POST',headers:{...headers,Origin:ACCOUNT_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify({...payload,action}),cache:'no-store'},25000);const result=await response.json();if(nativeAccountContext()?.revision!==before.revision)throw Error('La sesión cambió.');if(!response.ok)throw Error(typeof result.error==='string'?result.error:'No se completó la administración.');return result;}
