import type {TaxSnapshot} from '../tax/types';
import type {LedgerMovement} from '../money/types';
import {money,safe} from './pr-2026-exact';
export type PaymentReference2026={movementId:string;movementVersion:number};
export type PaymentEvidence2026=PaymentReference2026&{documentId:string;documentVersion:number;paymentReferences?:PaymentReference2026[]};
export const paymentReferences2026=(p:Pick<PaymentEvidence2026,'movementId'|'movementVersion'|'paymentReferences'>):PaymentReference2026[]=>[{movementId:p.movementId,movementVersion:p.movementVersion},...p.paymentReferences??[]];
/** One annual certificate may support several actual payments. No synthetic
 * annual financial movement, equal monthly allocation or new deduction is made. */
export function reviewPaymentEvidence2026(source:TaxSnapshot,p:PaymentEvidence2026){
 const pending:string[]=[],ids=new Set<string>(),payments:LedgerMovement[]=[];
 const docs=source.documents.filter(d=>d.id===p.documentId&&!d.deletedAt);
 if(source.year!==2026||docs.length!==1||docs[0].version!==p.documentVersion||source.documents.some(d=>d.supersedesId===p.documentId&&!d.deletedAt))pending.push('payment-current-document');
 for(const ref of paymentReferences2026(p)){
  const found=source.movements.filter(m=>m.id===ref.movementId&&!m.deletedAt),m=found[0];
  if(ids.has(ref.movementId)||found.length!==1||m.version!==ref.movementVersion||!['expense','debt_payment'].includes(m.kind)||!/^2026-\d{2}-\d{2}$/.test(m.date)||!Number.isFinite(Date.parse(m.date+'T00:00:00Z'))||new Date(m.date+'T00:00:00Z').toISOString().slice(0,10)!==m.date){pending.push('payment-current-reference');continue;}
  ids.add(ref.movementId);money(m.amountCents);payments.push(m);
 }
 if(docs[0]?.movementId&&!ids.has(docs[0].movementId))pending.push('payment-document-link');
 const paid=payments.reduce((n,m)=>n+money(m.amountCents),0n);
 return {pending:[...new Set(pending)],payments,paidCents:pending.length?null:safe(paid)};
}
