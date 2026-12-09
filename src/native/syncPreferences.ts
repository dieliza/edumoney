import {parsePairingCode,type SyncSettings} from '../web/sync';
import {updateWebSettings} from '../web/syncSettings';
import {updateAutoSync} from '../web/autoSyncStatus';
/** Pause/resume is distinct from forgetting or deleting a backup. Retain the private link. */
export async function setNativeSyncAutomatic(enabled:boolean){
 await updateWebSettings<Partial<SyncSettings>>(current=>{
  if(enabled&&!current?.code)throw Error('Revisa y confirma primero un código de enlace.');
  if(current?.code)parsePairingCode(current.code);
  return {...current,automatic:enabled};
 });
 updateAutoSync({state:'waiting',message:enabled?'Respaldo automático activado. Se comprobará al volver a la aplicación.':'Respaldo automático en pausa. El código y tus registros se conservan.'});
}
