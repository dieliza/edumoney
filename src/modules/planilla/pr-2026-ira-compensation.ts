import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney,ExactCents} from './pr-core-candidate';
import {candidateStatus,money,safe,parseExact} from './pr-2026-exact';

/** PR 1033.15(a)(7)(B),(H): adjusted wages/profession or occupation profit.
 * No federal self-employment tax return, no presumption that every asset/business
 * receipt qualifies. The existing IRA engine applies the statutory contribution cap.
 */
export type IraCompensationReview={year:number;completeSourcesAndAdjustmentsReviewed:boolean;
 businesses:{businessId:string;taxpayerId:string;documentId:string;documentVersion:number;certificateLineId:string;
  professionOrOccupationAndTaxYearReviewed:boolean;capitalRentAndExemptIncomeExcludedReviewed:boolean;
  eligibleAdjustedProfit:ConfirmedMoney}[];
};
export function preparePr2026IraCompensation(source:TaxSnapshot,people:{taxpayerId:string;salaryCents:number;adjustedBusinessIncomeCents:number;businesses:{id:string;net:ExactCents}[]}[],f:IraCompensationReview){
 const pending:string[]=[],owners=new Set<string>(),businesses=new Map<string,{taxpayerId:string;net:ExactCents}>(),seen=new Set<string>(),lines=new Set<string>();
 const usedDocumentIds=new Set<string>(),byTaxpayer:{taxpayerId:string;salaryCents:number;businessCompensationCents:number;eligibleEarnedIncomeCents:number}[]=[];
 if(source.year!==2026||f.year!==2026||!f.completeSourcesAndAdjustmentsReviewed)pending.push('IRA-compensation-scope');
 for(const p of people){
  if(!p.taxpayerId.trim()||owners.has(p.taxpayerId))pending.push('IRA-compensation-owner');owners.add(p.taxpayerId);money(p.salaryCents);money(p.adjustedBusinessIncomeCents);
  for(const b of p.businesses){if(!b.id.trim()||businesses.has(b.id))pending.push('IRA-compensation-business-identity');businesses.set(b.id,{taxpayerId:p.taxpayerId,net:b.net});}
 }
 const amountByOwner=new Map(people.map(p=>[p.taxpayerId,0n]));
 for(const r of f.businesses){
  const b=businesses.get(r.businessId),line=JSON.stringify([r.documentId,r.certificateLineId]);
  if(!b||b.taxpayerId!==r.taxpayerId||seen.has(r.businessId)||!r.certificateLineId.trim()||lines.has(line)||!r.professionOrOccupationAndTaxYearReviewed||!r.capitalRentAndExemptIncomeExcludedReviewed||!r.eligibleAdjustedProfit.verified){pending.push('IRA-compensation-business-review');continue;}
  seen.add(r.businessId);lines.add(line);
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt);
  if(docs.length!==1||docs[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt)){pending.push('IRA-compensation-current-evidence');continue;}
  const net=parseExact(b.net),claimed=money(r.eligibleAdjustedProfit.cents);
  // Never use gross receipts or a prior-year income ceiling as current remuneration.
  if(net.d!==1n||claimed>(net.n>0n?net.n:0n)){pending.push('IRA-compensation-net-profit-reconciliation');continue;}
  amountByOwner.set(r.taxpayerId,amountByOwner.get(r.taxpayerId)!+claimed);usedDocumentIds.add(r.documentId);
 }
 for(const p of people)if((amountByOwner.get(p.taxpayerId)??0n)>money(p.adjustedBusinessIncomeCents))pending.push('IRA-compensation-adjusted-business-AGI-reconciliation');
 if(!pending.length)for(const p of people){const earned=amountByOwner.get(p.taxpayerId)!;byTaxpayer.push({taxpayerId:p.taxpayerId,salaryCents:p.salaryCents,businessCompensationCents:safe(earned),eligibleEarnedIncomeCents:safe(money(p.salaryCents)+earned)});}
 return {...candidateStatus,ruleVersion:'PR-2026-IRA-compensation.1',pending:[...new Set(pending)],byTaxpayer,usedDocumentIds:[...usedDocumentIds]};
}
