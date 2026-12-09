import {cents} from '../../../core/money';
import {getMoneyStore} from '../../money/localStore';
import type {Bill} from '../../bills/types';
import {BusinessPayablesStore} from './store';
import {invoiceTotal} from './domain';
import {invoicePending,invoiceReminderDates,payablePushPlan,type PayablesData} from './schedule';
export async function allBusinessPayables():Promise<PayablesData>{const ledger=await getMoneyStore(),holders=await ledger.read(db=>db.getAllAsync<{id:string}>('SELECT id FROM business_holders')),store=new BusinessPayablesStore(ledger),result:PayablesData={invoices:[],payments:[],providers:[]};for(const h of holders){const d=await store.snapshot(h.id);result.invoices.push(...d.invoices);result.payments.push(...d.payments);for(const p of d.providers)if(!result.providers.some(v=>v.id===p.id))result.providers.push(p);}return result;}
export async function businessPayablePushPlan(now:Date){return payablePushPlan(await allBusinessPayables(),now);}
/** Existing device scheduler; generic text only. Each phase has its own stable identity. */
export async function businessInvoiceReminderBills():Promise<Bill[]>{const d=await allBusinessPayables();return d.invoices.filter(i=>invoicePending(i,d.payments)).flatMap(i=>{const paid=d.payments.filter(p=>p.holderId===i.holderId&&p.invoiceId===i.id&&!p.reversed).reduce((n,p)=>n+p.grossCents,0);return invoiceReminderDates(i).map(e=>({id:'business-payable:'+i.holderId+':'+i.id+':'+e.kind+':'+e.date,provider:'Factura del negocio',amountCents:cents(invoiceTotal(i)),paidCents:cents(paid),dueDate:e.date,categoryId:null,paymentKind:'expense' as const,reminderDays:0,seriesId:null,occurrenceDate:null,version:i.version,createdAt:null,updatedAt:null,voidedAt:null,legacyRecurrence:null}));});}
