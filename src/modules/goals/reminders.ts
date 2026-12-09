import {enableReminders} from '../bills/services';
export interface GoalReminderStatus{enabled:boolean;message:string}
let status:GoalReminderStatus={enabled:false,message:'Las fechas de tus metas están en Calendario.'};
export const getGoalReminderStatus=()=>status;
const listeners=new Set<()=>void>();
export function subscribeGoalReminders(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn);};}
let requesting:Promise<GoalReminderStatus>|undefined;
export function requestGoalReminders(){if(requesting)return requesting;requesting=(async()=>{try{const enabled=await enableReminders();status={enabled,message:enabled?'Permiso de recordatorios concedido en la última comprobación.':'Las fechas están guardadas. Revisa el permiso de notificaciones del dispositivo.'};}catch{status={enabled:false,message:'No se pudo solicitar el permiso. Tus fechas se conservan; reintenta desde Configuración.'};}for(const listener of listeners){try{listener();}catch{/* A view cannot invalidate the permission result. */}}return status;})().finally(()=>{requesting=undefined;});return requesting;}
