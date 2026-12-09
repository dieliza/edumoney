import { reminderPlan,outstanding } from './domain';
import type { Bill } from './types';
export interface ReminderPort {
 permission():Promise<boolean>;
 list():Promise<{id:string;at:number}[]>;
 cancel(id:string):Promise<void>;
 schedule(id:string,at:number):Promise<void>;
 presented?():Promise<string[]>;
 dismiss?(id:string):Promise<void>;
}
/** La cola evita que dos refrescos de pantallas dejen avisos obsoletos tras un pago. */
export class ReminderScheduler {
 private queue:Promise<unknown>=Promise.resolve();
 constructor(private port:ReminderPort){}
 sync(bills:Bill[],now:Date):Promise<string>{
  const next=this.queue.then(()=>this.reconcile(bills,now));this.queue=next.catch(()=>undefined);return next;
 }
 private async reconcile(bills:Bill[],now:Date){
  const plan=reminderPlan(bills,now);
  const allowed=await this.port.permission();
  const desired=allowed?[...new Map(plan.reminders.map(n=>[n.id,n])).values()]:[];
  const previous=(await this.port.list()).filter(n=>n.id.startsWith('edumoney-bill:'));
  const grouped=new Map<string,{id:string;at:number}[]>();for(const old of previous)grouped.set(old.id,[...(grouped.get(old.id)??[]),old]);
  const unchanged=new Set<string>();
  for(const [id,entries] of grouped){const target=desired.find(n=>n.id===id);if(entries.length===1&&target?.at===entries[0].at)unchanged.add(id);else await this.port.cancel(id);}
  for(const n of desired)if(!unchanged.has(n.id))await this.port.schedule(n.id,n.at);
  if(this.port.presented&&this.port.dismiss){const pending=new Set(bills.filter(b=>!b.voidedAt&&b.reminderDays!==null&&outstanding(b)>0).map(b=>'edumoney-bill:'+b.id));for(const id of new Set(await this.port.presented()))if(id.startsWith('edumoney-bill:')&&(!allowed||!pending.has(id)))await this.port.dismiss(id);}
  if(!allowed)return 'Avisos locales desactivados o sin permiso. Tus facturas siguen disponibles aquí.';
  return `${desired.length} aviso(s) local(es) programado(s) a las 9:00. ${plan.deferred?`${plan.deferred} quedan fuera del cupo; se incorporan al abrir la app cuando haya espacio. `:''}Los avisos cuya hora ya pasó no se envían retroactivamente. El sistema puede retrasarlos.`;
 }
}
