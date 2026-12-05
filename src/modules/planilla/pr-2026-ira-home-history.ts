import type {SqlDb} from '../money/store';
import type {IraHomeHistory,IraHomeObligation} from './pr-2026-ira-home-deferrals';
type Draft={year?:number;review2026?:{iraHomeDeferrals?:unknown}};
/** Reuse the existing versioned closure and audit tables. Read-only, no new
 * financial table or duplicate transaction. Historical reviews survive edits:
 * removal is a review signal, never an instruction to forget deferred income.
 */
export async function readIraHomeHistory(db:SqlDb,year:number):Promise<IraHomeHistory>{
 const problems:string[]=[],obligations=new Map<string,IraHomeObligation>(),current=new Set<string>(),conflicts=new Set<string>();
 const rows=await db.getAllAsync<{year:number;answers:string}>('SELECT tax_year AS year,answers_json AS answers FROM tax_closures WHERE tax_year>=2026 AND tax_year<? ORDER BY tax_year',year);
 const events=await db.getAllAsync<{year:number;before:string}>('SELECT tax_year AS year,before_json AS before FROM tax_closure_events WHERE tax_year>=2026 AND tax_year<? ORDER BY id DESC',year);
 function collect(value:Draft,taxYear:number,active:boolean){
  const reviews=value?.review2026?.iraHomeDeferrals;
  if(reviews===undefined)return;
  if(value.year!==taxYear||taxYear!==2026||!Array.isArray(reviews)){problems.push('IRA-home-history-invalid-review');return;}
  for(const raw of reviews){
   const r=raw as Record<string,unknown>,gross=r?.certifiedGross as {cents?:unknown;verified?:unknown}|undefined;
   if(!r||typeof r.id!=='string'||!r.id.trim()||typeof r.taxpayerId!=='string'||!r.taxpayerId||typeof r.propertyRef!=='string'||!r.propertyRef.trim()||typeof r.withdrawalId!=='string'||!r.withdrawalId||typeof gross?.cents!=='number'||!Number.isSafeInteger(gross.cents)||gross.cents<=0||gross.verified!==true||typeof r.documentId!=='string'||typeof r.deedDocumentId!=='string'||typeof r.withdrawalVersion!=='number'||!Number.isSafeInteger(r.withdrawalVersion)||r.withdrawalVersion<1||typeof r.documentVersion!=='number'||!Number.isSafeInteger(r.documentVersion)||r.documentVersion<1||typeof r.deedDocumentVersion!=='number'||!Number.isSafeInteger(r.deedDocumentVersion)||r.deedDocumentVersion<1||typeof r.purchaseOptionDocumentId!=='string'||typeof r.purchaseOptionDocumentVersion!=='number'||!Number.isSafeInteger(r.purchaseOptionDocumentVersion)||r.purchaseOptionDocumentVersion<1)continue;
   const key=JSON.stringify([taxYear,r.withdrawalId]);
   if(active)current.add(key);
   const previous=obligations.get(key);
   if(previous&&(previous.taxpayerId!==r.taxpayerId||previous.propertyRef!==r.propertyRef.trim()||previous.amountCents!==gross.cents||previous.withdrawalVersion!==r.withdrawalVersion||!previous.documentRefs.some(d=>d.id===r.documentId&&d.version===r.documentVersion)||!previous.documentRefs.some(d=>d.id===r.deedDocumentId&&d.version===r.deedDocumentVersion)||!previous.documentRefs.some(d=>d.id===r.purchaseOptionDocumentId&&d.version===r.purchaseOptionDocumentVersion))){conflicts.add(key);problems.push('IRA-home-history-conflicting-review');}
   if(!previous)obligations.set(key,{originYear:taxYear,id:r.id,taxpayerId:r.taxpayerId,propertyRef:r.propertyRef.trim(),withdrawalId:r.withdrawalId,withdrawalVersion:r.withdrawalVersion,amountCents:gross.cents,documentRefs:[{id:r.documentId,version:r.documentVersion},{id:r.deedDocumentId,version:r.deedDocumentVersion},{id:r.purchaseOptionDocumentId,version:r.purchaseOptionDocumentVersion}],documentIds:[...new Set([r.documentId,r.deedDocumentId,r.purchaseOptionDocumentId])],status:'review-required',reason:active?'prior-year-review':'changed-or-removed-review'});
  }
 }
 for(const row of rows)try{collect(JSON.parse(row.answers),row.year,true);}catch{problems.push('IRA-home-history-unreadable-current');}
 for(const row of events)try{const before=JSON.parse(row.before) as {answers?:string}|null;if(before?.answers)collect(JSON.parse(before.answers),row.year,false);}catch{problems.push('IRA-home-history-unreadable-audit');}
 return {obligations:[...obligations].map(([key,row])=>({...row,reason:current.has(key)&&!conflicts.has(key)?'prior-year-review' as const:'changed-or-removed-review' as const})),problems:[...new Set(problems)]};
}
