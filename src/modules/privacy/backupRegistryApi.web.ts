import {accountIdentity,receiptReaderAuthorization} from '../../web/accountService';
import {backupRegistryTransport} from './backupRegistryTransport';
export async function backupRegistryApi(body?:object,cursor?:string){const before=accountIdentity();if(!before||before.localOnly)throw Error('Inicia sesión con conexión para administrar copias.');const result=await backupRegistryTransport(await receiptReaderAuthorization(),body,cursor);if(accountIdentity()?.id!==before.id)throw Error('La sesión cambió.');return result;}
export async function registerCurrentBackup(access:string){const identity=accountIdentity();if(!identity||identity.localOnly)return false;await backupRegistryApi({action:'register',access});return true;}
