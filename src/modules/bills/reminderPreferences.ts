export interface ReminderPreferenceStorage {getItem(key:string):Promise<string|null>;setItem(key:string,value:string):Promise<void>}
const key='edumoney:bills:reminders:device:v1';
/** Device preference only. No financial data. Missing value preserves existing reminders. */
export function createReminderPreferences(storage:ReminderPreferenceStorage){return {
 async enabled(){const value=await storage.getItem(key);if(value===null)return true;if(value==='enabled')return true;if(value==='disabled')return false;throw new Error('No se pudo leer la preferencia de avisos.');},
 async setEnabled(enabled:boolean){await storage.setItem(key,enabled?'enabled':'disabled');},
};}
