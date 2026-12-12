import * as SecureStore from 'expo-secure-store';
import {sha256} from '@noble/hashes/sha2.js';
import {hmac} from '@noble/hashes/hmac.js';
import {bytesToHex,hexToBytes,utf8ToBytes} from '@noble/hashes/utils.js';
const key='edumoney.native-offline-verifier.v1',hash=(s:string)=>bytesToHex(sha256(utf8ToBytes(s)));
const derive=async(password:string,salt:string)=>{const {requireNativeModule}=await import('expo-modules-core');return requireNativeModule<{deriveKey(p:string,s:string):Promise<string>}>('EduMoneyBackupCrypto').deriveKey(password,salt);};
const proof=(derived:string,owner:string)=>{if(!/^[a-f0-9]{64}$/.test(derived))throw Error('Derivación local no válida.');return bytesToHex(hmac(sha256,hexToBytes(derived),utf8ToBytes('edumoney-native-local-access-v1:'+owner)));};
/** Same 600,000-iteration native PBKDF2 used by encrypted backups. No reusable server credential. */
export async function saveNativeOfflineGrant(owner:string,email:string,password:string){await SecureStore.deleteItemAsync(key);const {syncRandom}=await import('../web/syncRuntime.native');const salt=bytesToHex(syncRandom(16)),value={version:1,owner,emailHash:hash(email.trim().toLowerCase()),salt,proof:proof(await derive(password,salt),owner)};await SecureStore.setItemAsync(key,JSON.stringify(value),{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY});}
export const hasNativeOfflineGrant=async()=>!!await SecureStore.getItemAsync(key);
export const removeNativeOfflineGrant=()=>SecureStore.deleteItemAsync(key);
export async function readNativeOfflineGrant(email:string,password:string){let value;try{value=JSON.parse(await SecureStore.getItemAsync(key)??'null');}catch{throw Error('Entra con conexión para volver a preparar el acceso local.');}if(!value||value.version!==1||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value.owner??'')||!['emailHash','proof'].every(k=>/^[a-f0-9]{64}$/.test(value[k]??''))||!/^[a-f0-9]{32}$/.test(value.salt??'')||!password||password.length>128||value.emailHash!==hash(email.trim().toLowerCase()))throw Error('Revisa tu correo y contraseña o entra con conexión.');const expected=proof(await derive(password,value.salt),value.owner);let mismatch=0;for(let i=0;i<64;i++)mismatch|=expected.charCodeAt(i)^value.proof.charCodeAt(i);if(mismatch)throw Error('Revisa tu correo y contraseña o entra con conexión.');return value.owner as string;}
