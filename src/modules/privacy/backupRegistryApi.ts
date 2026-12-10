import {nativeAccountAuthorization,nativeAccountContext} from '../../native/accountSession';
import {backupRegistryTransport} from './backupRegistryTransport';
export async function backupRegistryApi(body?:object,cursor?:string){const before=nativeAccountContext();if(!before)throw Error('Inicia sesión con conexión para administrar copias.');const result=await backupRegistryTransport(await nativeAccountAuthorization(),body,cursor);const after=nativeAccountContext();if(after?.id!==before.id||after.revision!==before.revision)throw Error('La sesión cambió.');return result;}
export async function registerCurrentBackup(access:string){if(!nativeAccountContext())return false;await backupRegistryApi({action:'register',access});return true;}
