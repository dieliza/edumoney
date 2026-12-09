import {cents} from '../../../core/money';
import {getMoneyStore} from '../../money/localStore';
import type {Bill} from '../../bills/types';
import {BusinessPayablesStore} from './store';
import {invoiceTotal} from './domain';
/** Uses the existing generic, local bill scheduler. No supplier data is transmitted. */
export async function businessInvoiceReminderBills():Promise<Bill[]>{const ledger=await getMoneyStore(),holders=await ledger.read(db=>db.getAllAsync<{id:string}>('SELECT id FROM business_holders')),store=new BusinessPayablesStore(ledger),bills:Bill[]=[];for(const h of holders){const d=await store.snapshot(h.id);for(const i of d.invoices){if(i.voided)continue;const paid=d.payments.filter(p=>p.invoiceId===i.id&&!p.reversed).reduce((n,p)=>n+p.grossCents,0);if(paid>=invoiceTotal(i))continue;bills.push({id:'business-payable:'+h.id+':'+i.id,provider:'Factura del negocio',amountCents:cents(invoiceTotal(i)),paidCents:cents(paid),dueDate:i.dueOn,categoryId:null,paymentKind:'expense',reminderDays:3,seriesId:null,occurrenceDate:null,version:i.version,createdAt:null,updatedAt:null,voidedAt:null,legacyRecurrence:null});}}return bills;}
