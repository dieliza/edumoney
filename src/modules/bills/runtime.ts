import {businessInvoiceReminderBills} from '../business/payables/reminders';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createReminderPreferences} from './reminderPreferences';
import { localToday } from '../money/domain';
import { getBillsStore } from './localStore';
import { syncReminders } from './services';
export const billReminderPreferences=createReminderPreferences(AsyncStorage);
let queue:Promise<unknown>=Promise.resolve();
/** Se vuelve a leer dentro de la cola: un refresco antiguo no puede reinstalar avisos ya pagados. */
export function refreshBills(){
 const next=queue.then(async()=>{
  const store=await getBillsStore();await store.materialize(localToday());const data=await store.snapshot();
  let reminderMessage:string,remindersPending=false;
  try{const enabled=await billReminderPreferences.enabled();reminderMessage=await syncReminders(enabled?[...data.bills,...await businessInvoiceReminderBills()]:[]);if(!enabled)reminderMessage='Avisos de facturas desactivados en este dispositivo. Tus vencimientos y pagos se conservan.';}catch{remindersPending=true;reminderMessage='No se pudieron actualizar los avisos. Revisa permisos y vuelve a intentarlo; los datos financieros están conservados.';}
  return {store,data,reminderMessage,remindersPending};
 });queue=next.catch(()=>undefined);return next;
}

/** Uses the same queue as refreshes, so an older read cannot reinstall disabled notices. */
export function setBillRemindersEnabled(enabled:boolean){
 const next=queue.then(async()=>{await billReminderPreferences.setEnabled(enabled);const store=await getBillsStore(),data=await store.snapshot();await syncReminders(enabled?[...data.bills,...await businessInvoiceReminderBills()]:[]);});queue=next.catch(()=>undefined);return next;
}
