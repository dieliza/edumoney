import {reviewSettlementEvidence2026} from './pr-2026-settlement-evidence';
import type {TaxSnapshot} from '../tax/types';
import type {preparePr2026MarriedCase} from './pr-2026-married';
import {candidateCreditsAndPayments2026,type ReviewedTaxCredit,type ReviewedTaxPayment} from './pr-2026-credits-payments';
import {candidateStatus,money,parseExact,plus,rational,exact} from './pr-2026-exact';
type VersionedEvidence={documentVersion:number};
type Review={credits:(ReviewedTaxCredit&VersionedEvidence)[];payments:(ReviewedTaxPayment&VersionedEvidence)[]};
/** CO settles a single joint obligation once. Separate returns never pool payments
 * or refunds. Amounts here are already-eligible reviewed credits, not automatic
 * eligibility for CT/special credits. No bank transfer or tax filing is performed.
 */
export function settlePr2026MarriedCase(source:TaxSnapshot,prepared:ReturnType<typeof preparePr2026MarriedCase>,f:{completeCreditsAndPaymentsReviewed:boolean;joint?:Review;people?:({filerId:string}&Review)[]}){
 const pending=[...prepared.pending],ids=new Set<string>(),evidence=new Set<string>();
 const base={...candidateStatus,pending,jointSettlement:null as ReturnType<typeof candidateCreditsAndPayments2026>|null,byFiler:[] as {filerId:string;settlement:ReturnType<typeof candidateCreditsAndPayments2026>}[]};
 if(source.year!==2026||JSON.stringify(source)!==prepared.sourceFingerprint)pending.push('married-settlement-stale-source');
 if(!f.completeCreditsAndPaymentsReviewed||prepared.columns.length!==2)pending.push('married-settlement-completeness');
 const separate=prepared.mode==='separate';
 if(separate?(!!f.joint||f.people?.length!==2):(!f.joint||!!f.people?.length))pending.push('married-settlement-mode');
 const filers=new Set(prepared.columns.map(c=>c.filerId)),seenFilers=new Set<string>();
 const reviews:(Review&{filerId?:string})[]=separate?(f.people??[]):f.joint?[f.joint]:[];
 for(const review of reviews){
  if(review.filerId!==undefined){if(!filers.has(review.filerId)||seenFilers.has(review.filerId))pending.push('married-settlement-owner');seenFilers.add(review.filerId);}
  for(const row of [...review.credits,...review.payments]){
   const docs=source.documents.filter(d=>d.id===row.evidenceId&&!d.deletedAt);
   if(ids.has(row.id)||evidence.has(row.evidenceId)||docs.length!==1||docs[0].version!==row.documentVersion||source.documents.some(d=>d.supersedesId===row.evidenceId&&!d.deletedAt))pending.push('married-settlement-current-unique-evidence');
   ids.add(row.id);evidence.add(row.evidenceId);
  }
  const deductionDocs=[...(prepared.workpaper.personalScheduleA?.usedDocumentIds??[]),...(prepared.workpaper.education?.usedDocumentIds??[]),...(prepared.workpaper.studentPrincipal?.usedDocumentIds??[]),...(prepared.workpaper.casualties?.usedDocumentIds??[])];
  if(review.credits.some(c=>deductionDocs.includes(c.evidenceId)))pending.push('married-settlement-credit-deduction-evidence-reuse');
 }
 const allRows=reviews.flatMap(r=>[...r.credits,...r.payments]);pending.push(...reviewSettlementEvidence2026(source,allRows));
 const reserved=[...(prepared.workpaper.personalScheduleA?.usedDocumentIds??[]),...(prepared.workpaper.education?.usedDocumentIds??[]),...(prepared.workpaper.studentPrincipal?.usedDocumentIds??[]),...(prepared.workpaper.casualties?.usedDocumentIds??[])];pending.push(...reviewSettlementEvidence2026(source,reviews.flatMap(r=>r.credits),reserved));
 const apply=(review:Review,liability:NonNullable<typeof prepared.combinedLiabilityBeforeOtherCredits>,withheld:NonNullable<typeof prepared.combinedLiabilityBeforeOtherCredits>,filerId?:string)=>{
  for(const payment of review.payments.filter(p=>p.kind==='withholding')){
   const matched=prepared.withholdingEvidence.filter(e=>e.documentId===payment.evidenceId&&(!filerId||e.filerId===filerId));
   const value=matched.reduce((sum,e)=>plus(sum,parseExact(e.amount)),rational(0n));
   if(!matched.length||value.n!==money(payment.amount.cents)*value.d)pending.push('married-settlement-withholding-owner-evidence');
  }
  const w=parseExact(withheld),claimed=review.payments.filter(p=>p.kind==='withholding'&&p.amount.verified).reduce((n,p)=>n+money(p.amount.cents),0n);
  if(w.d!==1n||w.n!==claimed)pending.push('married-settlement-withholding-reconciliation');
  return candidateCreditsAndPayments2026({year:2026,completeCreditsAndPaymentsReviewed:!pending.length,liabilityBeforeTheseCredits:{value:liability,verified:!pending.length},credits:review.credits,payments:review.payments});
 };
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 if(separate){
  const byFiler=prepared.columns.map(c=>{const liability=c.core?.exact.liabilityBeforeOtherCredits;if(!liability){pending.push('married-settlement-missing-core');return null;}const settlement=apply(f.people!.find(p=>p.filerId===c.filerId)!,liability,c.withholdingForReview,c.filerId);pending.push(...settlement.pending);return {filerId:c.filerId,settlement};}).filter((r):r is NonNullable<typeof r>=>r!==null);
  return {...base,byFiler,pending:[...new Set(pending)]};
 }
 if(!prepared.combinedLiabilityBeforeOtherCredits)return {...base,pending:['married-settlement-missing-core']};
 const withheld=exact(prepared.columns.reduce((sum,c)=>plus(sum,parseExact(c.withholdingForReview)),rational(0n)));
 const jointSettlement=apply(f.joint!,prepared.combinedLiabilityBeforeOtherCredits,withheld);pending.push(...jointSettlement.pending);
 return {...base,jointSettlement,pending:[...new Set(pending)]};
}
