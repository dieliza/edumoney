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
export async function signinNativeAccount(email:string,password:string){if(working)throw Error('Espera a que termine el acceso.');working=true;try{ready=false;const user=await client.signin(email,password),bound=await owner();if(bound&&bound!==user.id)throw Error('Esta instalación está vinculada a otra cuenta. Sus registros se conservan y no se mostrarán.');const key=await client.workspaceKey(),legacy=new File(Paths.document,'SQLite','edumoney.db').exists;pending={id:user.id,key,legacy};if(!bound&&legacy)return {needsLocalConfirmation:true};await enroll(pending);return {needsLocalConfirmation:false};}catch(e){lockNativeAccount();throw e;}finally{working=false;}}
export async function confirmNativeLocalRecords(){if(working||!pending)throw Error('Vuelve a entrar para revisar el vínculo.');working=true;try{await enroll(pending);}catch(e){lockNativeAccount();throw e;}finally{working=false;}}
export const signupNativeAccount=(email:string,password:string,repeat:string)=>client.signup(email,password,repeat);
export const recoverNativeAccount=(email:string)=>client.recover(email);
export function nativeAccountContext(){const identity=ready?client.identity():null;return identity?{id:identity.id,revision}:undefined;}
export async function nativeAccountAuthorization(){if(!ready)throw Error('Inicia sesión con tu cuenta de EduMoney para verificar el acceso.');try{return await client.authorization();}catch(e){lockNativeAccount();throw e;}}
export const nativeReaderAuthorization=nativeAccountAuthorization;
