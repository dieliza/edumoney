import {useEffect,useRef,useState} from 'react';
import {ActionButton,Body,Card,SectionHeading} from '../../ui/components';
import {ErrorNotice} from '../money/fields';
import {userMessage} from '../../core/errors';
import {billReminderPreferences,refreshBills,setBillRemindersEnabled} from '../bills/runtime';
import {enableReminders} from '../bills/services';
export function BillNotificationSettings({web}:{web:boolean}){
 const [enabled,setEnabled]=useState<boolean|null>(null),[status,setStatus]=useState('Comprobando avisos…'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const inFlight=useRef(false);
 async function load(){const [preference,result]=await Promise.all([billReminderPreferences.enabled(),refreshBills()]);setEnabled(preference);setStatus(result.reminderMessage);}
 useEffect(()=>{let active=true;void Promise.all([billReminderPreferences.enabled(),refreshBills()]).then(([preference,result])=>{if(active){setEnabled(preference);setStatus(result.reminderMessage);}}).catch(e=>{if(active)setError(userMessage(e));});return()=>{active=false;};},[]);
 async function action(task:()=>Promise<unknown>){if(inFlight.current)return;inFlight.current=true;setBusy(true);setError('');try{await task();await load();}catch(e){setError(userMessage(e));}finally{inFlight.current=false;setBusy(false);}}
 return <><SectionHeading title="Facturas y recordatorios"/><Card row><Body>{status}</Body><Body muted>Esta preferencia corresponde al dispositivo. Desactivar cancela los avisos locales de facturas; no borra facturas, pagos ni fechas. El permiso del sistema se administra aparte.</Body>{web?<Body>Esta versión web no programa avisos de facturas con la app cerrada. Próximas, Calendario y la copia al calendario siguen disponibles.</Body>:enabled!==null?<ActionButton secondary title={enabled?'Desactivar avisos de facturas':'Activar avisos de facturas'} onPress={()=>void action(async()=>{if(!enabled){const granted=await enableReminders();if(!granted)throw new Error('Permiso no concedido. Revisa los ajustes del dispositivo.');}await setBillRemindersEnabled(!enabled);})}/>:null}<ActionButton secondary title="Revisar avisos y próximas fechas" onPress={()=>void action(async()=>undefined)}/><ErrorNotice message={error}/></Card>{busy?<Body>Actualizando preferencias…</Body>:null}</>;
}
