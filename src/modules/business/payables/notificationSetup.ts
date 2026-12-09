import {notifyInboxChanged} from '../../notifications/events';
import {getGoalReminderStatus,requestGoalReminders} from '../../goals/reminders';
/** Called directly from the Save gesture. Reuses the existing platform permission flow. */
export function preparePayableNotifications(){if(getGoalReminderStatus().enabled)return Promise.resolve(getGoalReminderStatus());return requestGoalReminders().catch(()=>({enabled:false,message:'La fecha quedó guardada. Revisa el permiso de notificaciones en Configuración.'}));}
/** Refresh the same local scheduler after a committed save, payment or deletion. */
export async function refreshPayableNotifications(){notifyInboxChanged();try{const {refreshBills}=await import('../../bills/runtime');await refreshBills();}catch{/* Saved records remain authoritative; the next app refresh retries notices. */}}
