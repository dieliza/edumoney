import {priorHomeObligationRecord2026} from './pr-2026-ira-prior-home';
import type {SqlDb} from '../money/store';
import type {IraHomeHistory,IraHomeObligation} from './pr-2026-ira-home-deferrals';
/** Existing closure/audit tables retain potential obligations even after an edit.
 * Read-only. An unknown basis or corrupt review cannot silently erase tax history.
 */
export async function readIraHomeHistory(db:SqlDb,year:number):Promise<IraHomeHistory>{
 const problems:string[]=[],obligations=new Map<string,IraHomeObligation>(),current=new Set<string>(),conflicts=new Set<string>();
 const rows=await db.getAllAsync<{year:number;answers:string}>('SELECT tax_year AS year,answers_json AS answers FROM tax_closures WHERE tax_year>=2026 AND tax_year<? ORDER BY tax_year',year);
 const events=await db.getAllAsync<{year:number;before:string}>('SELECT tax_year AS year,before_json AS before FROM tax_closure_events WHERE tax_year>=2026 AND tax_year<? ORDER BY id DESC',year);
 const object=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const confirmed=(v:unknown):v is {cents:number;verified:true}=>object(v)&&v.verified===true&&typeof v.cents==='number'&&Number.isSafeInteger(v.cents)&&v.cents>=0;
 function collect(value:unknown,taxYear:number,active:boolean){
  if(!object(value)||value.year!==taxYear||taxYear!==2026){problems.push('IRA-home-history-invalid-review');return;}
  const review=value.review2026;if(review===undefined||review===null)return;
  if(!object(review)){problems.push('IRA-home-history-invalid-review');return;}
  const reviews=review.iraHomeDeferrals;if(reviews===undefined)return;
  if(!Array.isArray(reviews)){problems.push('IRA-home-history-invalid-review');return;}
  for(const raw of reviews){
   if(!object(raw)){problems.push('IRA-home-history-invalid-entry');continue;}
   if(raw.deferralOrigin==='certified-prior-year'){
    const parsed=priorHomeObligationRecord2026(raw);if(parsed.pending.length||!parsed.obligation){problems.push(...parsed.pending);continue;}const item=parsed.obligation,key=JSON.stringify(['prior-document',item.originYear,raw.documentId,item.certificateLineId]);if(active)current.add(key);const previous=obligations.get(key);if(previous&&(previous.taxpayerId!==item.taxpayerId||previous.propertyRef!==item.propertyRef||previous.amountCents!==item.amountCents||item.documentRefs.some(d=>!previous.documentRefs.some(p=>p.id===d.id&&p.version===d.version)))){conflicts.add(key);problems.push('IRA-home-history-conflicting-review');}
    const sale=raw.dispositionReview;if(active&&raw.noDispositionThroughTaxYearEndReviewed===false&&object(sale)&&typeof sale.date==='string'&&/^2026-\d{2}-\d{2}$/.test(sale.date)&&sale.ordinaryIncomeRegardlessOfPropertyGainReviewed===true&&sale.noSeparateDeferredIncomeRecordedReviewed===true&&typeof sale.documentId==='string'&&typeof sale.documentVersion==='number'&&typeof sale.propertyTaxDocumentId==='string'&&typeof sale.propertyTaxDocumentVersion==='number')item.reviewedRecognition={year:2026,date:sale.date,amountCents:item.amountCents,documentRefs:[{id:sale.documentId,version:sale.documentVersion},{id:sale.propertyTaxDocumentId,version:sale.propertyTaxDocumentVersion}]};if(!previous)obligations.set(key,item);continue;
   }
   const r=raw,gross=r.certifiedGross,basis=r.certifiedExemptBasis;
   if(!confirmed(gross)||gross.cents===0)continue;
   if(!confirmed(basis)||basis.cents>gross.cents||(basis.cents>0&&(r.distributionBasisAllocationReviewed!==true||!confirmed(r.certifiedTaxable)||r.certifiedTaxable.cents!==gross.cents-basis.cents))){problems.push('IRA-home-history-unverified-basis');continue;}
   const taxable=gross.cents-basis.cents;if(taxable===0)continue;
   if(typeof r.id!=='string'||!r.id.trim()||typeof r.taxpayerId!=='string'||!r.taxpayerId.trim()||typeof r.propertyRef!=='string'||!r.propertyRef.trim()||typeof r.withdrawalId!=='string'||!r.withdrawalId||typeof r.withdrawalVersion!=='number'||!Number.isSafeInteger(r.withdrawalVersion)||r.withdrawalVersion<1){problems.push('IRA-home-history-invalid-entry');continue;}
   const purpose=r.purpose??'purchase';
   if(purpose!=='purchase'&&purpose!=='construction'){problems.push('IRA-home-history-invalid-entry');continue;}
   const pairs=purpose==='construction'?[['documentId','documentVersion'],['constructionContractDocumentId','constructionContractDocumentVersion'],['constructionPaymentDocumentId','constructionPaymentDocumentVersion']]:[['documentId','documentVersion'],['purchaseOptionDocumentId','purchaseOptionDocumentVersion'],['deedDocumentId','deedDocumentVersion']];
   const documentRefs:{id:string;version:number}[]=[];
   for(const [idKey,versionKey]of pairs){const id=r[idKey],version=r[versionKey];if(typeof id!=='string'||!id||typeof version!=='number'||!Number.isSafeInteger(version)||version<1)break;documentRefs.push({id,version});}
   if(documentRefs.length!==3){problems.push('IRA-home-history-invalid-evidence');continue;}
   const key=JSON.stringify([taxYear,r.withdrawalId]);if(active)current.add(key);
   const row:IraHomeObligation={originYear:taxYear,id:r.id,taxpayerId:r.taxpayerId,propertyRef:r.propertyRef.trim(),withdrawalId:r.withdrawalId,withdrawalVersion:r.withdrawalVersion,amountCents:taxable,grossCents:gross.cents,exemptBasisCents:basis.cents,purpose,documentRefs,documentIds:[...new Set(documentRefs.map(d=>d.id))],status:'review-required',reason:active?'prior-year-review':'changed-or-removed-review'};
   // Preserve a reviewed same-year recognition as evidence, not as automatic
   // discharge: future-year preparation must reconcile the filed return and docs.
   const sale=r.dispositionReview;
   if(active&&r.noDispositionThroughTaxYearEndReviewed===false&&object(sale)&&typeof sale.date==='string'&&/^2026-\d{2}-\d{2}$/.test(sale.date)&&sale.ordinaryIncomeRegardlessOfPropertyGainReviewed===true&&sale.propertyGainOrLossAndExemptionReviewed===true&&sale.noSeparateDeferredIncomeRecordedReviewed===true&&confirmed(sale.certifiedTaxablePropertyGain)&&sale.certifiedTaxablePropertyGain.cents===0&&typeof sale.documentId==='string'&&sale.documentId&&typeof sale.documentVersion==='number'&&Number.isSafeInteger(sale.documentVersion)&&sale.documentVersion>0&&typeof sale.propertyTaxDocumentId==='string'&&sale.propertyTaxDocumentId&&typeof sale.propertyTaxDocumentVersion==='number'&&Number.isSafeInteger(sale.propertyTaxDocumentVersion)&&sale.propertyTaxDocumentVersion>0)row.reviewedRecognition={year:2026,date:sale.date,amountCents:taxable,documentRefs:[{id:sale.documentId,version:sale.documentVersion},{id:sale.propertyTaxDocumentId,version:sale.propertyTaxDocumentVersion}]};
   const previous=obligations.get(key);
   if(previous&&(previous.taxpayerId!==row.taxpayerId||previous.propertyRef!==row.propertyRef||previous.amountCents!==row.amountCents||previous.withdrawalVersion!==row.withdrawalVersion||documentRefs.some(d=>!previous.documentRefs.some(p=>p.id===d.id&&p.version===d.version)))){conflicts.add(key);problems.push('IRA-home-history-conflicting-review');}
   if(!previous)obligations.set(key,row);
  }
 }
 for(const row of rows)try{collect(JSON.parse(row.answers),row.year,true);}catch{problems.push('IRA-home-history-unreadable-current');}
 for(const row of events)try{const before:unknown=JSON.parse(row.before);if(before===null)continue;if(!object(before)||typeof before.answers!=='string'){problems.push('IRA-home-history-unreadable-audit');continue;}collect(JSON.parse(before.answers),row.year,false);}catch{problems.push('IRA-home-history-unreadable-audit');}
 return {obligations:[...obligations].map(([key,row])=>({...row,reason:current.has(key)&&!conflicts.has(key)?'prior-year-review' as const:'changed-or-removed-review' as const})),problems:[...new Set(problems)]};
}
