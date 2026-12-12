import {compareSyncTables} from './syncIdentity';
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {Screen,Card,Body,ActionButton} from '../ui/components';
import {Field,ErrorNotice} from '../modules/money/fields';
import {autoSyncSnapshot,subscribeAutoSync} from './autoSyncStatus';
import {syncSettings,activateBackup,reviewRecovery,synchronize,resolveSync,type SyncConflict,type SyncSettings} from './sync';
import {setNativeSyncAutomatic} from '../native/syncPreferences';
export default function NativeSyncScreen(){
 const automatic=useSyncExternalStore(subscribeAutoSync,autoSyncSnapshot,autoSyncSnapshot);
 const [settings,setSettings]=useState<SyncSettings>(),[code,setCode]=useState(''),[show,setShow]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[conflict,setConflict]=useState<SyncConflict>(),[confirmation,setConfirmation]=useState('');
 const lock=useRef(false),mounted=useRef(false);
 useEffect(()=>{mounted.current=true;void syncSettings().then(s=>{if(mounted.current)setSettings(s);}).catch(()=>{if(mounted.current)setError('No se pudo abrir el código privado.');});return()=>{mounted.current=false;};},[]);
 async function refresh(){const value=await syncSettings();if(mounted.current)setSettings(value);}
 async function act(task:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await task();}catch(e){if(mounted.current)setError(e instanceof Error?e.message:'No se pudo completar.');}finally{lock.current=false;if(mounted.current)setBusy(false);}}
 function cancelReview(){setConflict(undefined);setConfirmation('');setNotice('Revisión cancelada. Ambas copias se conservan.');}
 async function choose(which:'local'|'remote'){if(!conflict)return;const message=await resolveSync(conflict,which,confirmation);if(mounted.current){setNotice(message);setConflict(undefined);setConfirmation('');}await refresh();}
 return <Screen back title="Respaldo y sincronización" demo={false}>
 <Card row><Body>{automatic.message}</Body><Body>El respaldo envía registros guardados y cifrados cuando está activado. Los cambios se reciben automáticamente con la app en primer plano cuando no hay formularios abiertos. También puedes pulsar Sincronizar ahora. Los borradores abiertos se conservan.</Body><Body>Una recuperación reemplaza la copia local completa solo después de revisar y confirmar. No mezcla copias ni ejecuta transferencias bancarias.</Body></Card>
 <ErrorNotice message={error}/>{notice?<Body>{notice}</Body>:null}
 <Card><Body>Enlace de este dispositivo: {settings?.code?'configurado':'sin configurar'}. Respaldo automático: {settings?.automatic===false?'en pausa':settings?.code?'activado':'sin configurar'}.</Body><Body>Conserva tu código privado fuera del dispositivo. Quien tenga el código puede acceder a esa copia cifrada; no lo compartas con otras personas.</Body>{show&&settings?.code?<Body>{settings.code}</Body>:null}{!busy?<ActionButton title={show?'Ocultar código':'Mostrar código'} secondary onPress={()=>setShow(v=>!v)}/>:null}</Card>
 <Field label="Código privado del otro dispositivo o de recuperación" value={code} onChangeText={value=>{if(lock.current)return;setCode(value);setConflict(undefined);setConfirmation('');}} secure={!show} maxLength={160}/>
 {busy?<Body>Procesando…</Body>:<>
 <ActionButton title="Revisar código antes de enlazar" onPress={()=>void act(async()=>{const review=await reviewRecovery(code);if(mounted.current){setConflict(review);setConfirmation('');setCode('');setShow(false);setNotice('Código revisado. No se cambió el enlace ni se reemplazaron registros.');}})}/>
 {!settings?.code?<ActionButton title="Crear enlace de respaldo" onPress={()=>void act(async()=>{await activateBackup();await refresh();if(mounted.current)setNotice('Enlace creado. Conserva el código privado antes de cambiar de dispositivo.');})}/>:null}
 {settings?.code?<><ActionButton title="Sincronizar ahora" onPress={()=>void act(async()=>{const result=await synchronize();if(mounted.current){setNotice(result.message);setConflict(result.conflict);setConfirmation('');}await refresh();})}/><ActionButton title={settings.automatic===false?'Reactivar respaldo automático':'Pausar respaldo automático'} secondary onPress={()=>void act(async()=>{await setNativeSyncAutomatic(settings.automatic===false);if(mounted.current){setConflict(undefined);setConfirmation('');setNotice(settings.automatic===false?'Respaldo automático reactivado.':'Respaldo pausado. El código y los registros se conservan.');}await refresh();})}/></>:null}
 </>}
 {conflict?<Card><Body>{conflict.recovery?'Copia de recuperación revisada. El enlace actual sigue intacto.':'Hay copias distintas. No se eligió ninguna automáticamente.'} Conserva un respaldo antes de reemplazar. La elección afecta todos los registros y comprobantes, no solo las transacciones.</Body>
 {compareSyncTables(conflict.local,conflict.remote).map(row=><Body key={row.table}>{row.label}: {row.localCount} aquí · {row.remoteCount} en el otro dispositivo. El contenido puede diferir aunque las cantidades coincidan.</Body>)}
 <Field label="Escribe REEMPLAZAR para elegir una copia" value={confirmation} onChangeText={setConfirmation}/>{!busy?<>{!conflict.recovery?<ActionButton title="Conservar esta copia y enviarla" onPress={()=>void act(()=>choose('local'))}/>:null}<ActionButton title="Recibir copia remota" secondary onPress={()=>void act(()=>choose('remote'))}/><ActionButton title="Cancelar y conservar ambas copias" secondary onPress={cancelReview}/></>:null}</Card>:null}
 </Screen>;
}
