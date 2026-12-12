import {saveNativeOfflineGrant,readNativeOfflineGrant,removeNativeOfflineGrant} from './offlineGrant';
import {readNativeBiometricGrant,saveNativeBiometricGrant} from './biometricGrant';
import * as SecureStore from 'expo-secure-store';
import {File,Paths} from 'expo-file-system';
import {createNativeAccountClient} from './accountClient';
import {configureAccountSync} from '../web/sync';
const ownerKey='edumoney.native-account-owner.v1';
const client=createNativeAccountClient((url,options)=>fetch(url,options));
const listeners=new Set<()=>void>();
let ready=false,revision=0,pending:{id:string;key:string;legacy:boolean}|undefined,working=false;
export const nativeAccountReady=()=>ready;
export function subscribeNativeAccount(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn);};}
function emit(){listeners.forEach(fn=>fn());}
export function lockNativeAccount(){revision++;ready=false;pending=undefined;client.lock();emit();}
async function owner(){const id=await SecureStore.getItemAsync(ownerKey);if(id!==null&&!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))throw Error('No se pudo validar el vínculo local. Conserva los datos de esta instalación.');return id;}
async function enroll(value:{id:string;key:string;legacy:boolean}){if(client.identity()?.id!==value.id)throw Error('La sesión cambió.');const previous=await owner();if(previous&&previous!==value.id)throw Error('Esta instalación conserva registros de otra cuenta. No se cambiaron ni mostraron sus datos.');if(!previous)await SecureStore.setItemAsync(ownerKey,value.id,{keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY});
 // The existing sync client preserves manual links and automatic opt-out. Legacy data gets no fresh baseline.
 await configureAccountSync(value.id,value.key,!value.legacy);if(client.identity()?.id!==value.id)throw Error('La sesión cambió.');pending=undefined;revision++;ready=true;emit();}
export async function signinNativeAccount(email:string,password:string){if(working)throw Error('Espera a que termine el acceso.');working=true;try{ready=false;const user=await client.signin(email,password),bound=await owner();if(bound&&bound!==user.id)throw Error('Esta instalación está vinculada a otra cuenta. Sus registros se conservan y no se mostrarán.');const key=await client.workspaceKey(),legacy=new File(Paths.document,'SQLite','edumoney.db').exists;await saveNativeOfflineGrant(user.id,user.email,password).catch(()=>{});pending={id:user.id,key,legacy};if(!bound&&legacy)return {needsLocalConfirmation:true};await enroll(pending);return {needsLocalConfirmation:false};}catch(e){lockNativeAccount();throw e;}finally{working=false;}}
export async function confirmNativeLocalRecords(){if(working||!pending)throw Error('Vuelve a entrar para revisar el vínculo.');working=true;try{await enroll(pending);}catch(e){lockNativeAccount();throw e;}finally{working=false;}}
export const signupNativeAccount=(email:string,password:string,repeat:string)=>client.signup(email,password,repeat);
export const recoverNativeAccount=(email:string)=>client.recover(email);
export function nativeAccountContext(){const identity=ready?client.identity():null;return identity?{id:identity.id,revision}:undefined;}
export async function nativeAccountAuthorization(){if(!ready||!client.identity())throw Error('Inicia sesión con tu correo y contraseña para utilizar servicios en línea.');try{return await client.authorization();}catch(e){lockNativeAccount();throw e;}}
export const nativeReaderAuthorization=nativeAccountAuthorization;

export async function enableNativeBiometric(){const actor=client.identity();if(!ready||!actor||working)throw Error('Entra con tu correo y contraseña para activar la biometría.');working=true;try{const expected=revision;await client.authorization();if(await owner()!==actor.id)throw Error('No se pudo validar el propietario local.');await saveNativeBiometricGrant(actor.id);if(revision!==expected||client.identity()?.id!==actor.id){const {removeNativeBiometricGrant}=await import('./biometricGrant');await removeNativeBiometricGrant();throw Error('La sesión cambió.');}}finally{working=false;}}
export async function unlockNativeBiometric(){if(working)throw Error('Espera a que termine el acceso.');working=true;try{const expected=revision,actor=await readNativeBiometricGrant();if(await owner()!==actor||revision!==expected)throw Error('La biometría no corresponde a los registros de esta cuenta.');client.lock();pending=undefined;revision++;ready=true;emit();}finally{working=false;}}

export function nativeAccountIdentity(){const actor=ready?client.identity():null;return actor?{...actor,admin:client.isOwner(),localOnly:false}:null;}
export async function nativeOwnerMfaCommand(action:'status'|'enroll'|'verify'|'cancel',params?:{id?:string;code?:string}){if(!ready)throw Error('Inicia sesión con conexión.');return client.ownerMfa(action,params);}
export async function changeNativeAccountPassword(current:string,password:string,repeat:string){if(!ready)throw Error('Inicia sesión con conexión.');await client.changePassword(current,password,repeat);try{await removeNativeOfflineGrant();const {removeNativeBiometricGrant}=await import('./biometricGrant');await removeNativeBiometricGrant();}finally{lockNativeAccount();}}

export async function unlockNativeOffline(email:string,password:string){if(working)throw Error('Espera a que termine el acceso.');working=true;try{const expected=revision,actor=await readNativeOfflineGrant(email,password);if(await owner()!==actor||revision!==expected)throw Error('Este acceso local no corresponde a la cuenta de esta instalación.');client.lock();pending=undefined;revision++;ready=true;emit();}finally{working=false;}}
