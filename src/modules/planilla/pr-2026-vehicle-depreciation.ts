import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_BUSINESS_RULES as rules} from './pr-2026-business-rules';
import {candidateStatus,exact,money,rational,minimum,minus} from './pr-2026-exact';
export type AutomobileReview2026={documentId:string;documentVersion:number;certificateLineId:string;
 ordinaryOwnedPassengerCarNoLeaseSellerOrSpecialRegimeReviewed:boolean;
 limitedBasisAndAnnualScheduleReviewed:boolean;
 priorAllowedDepreciationAndStableUseReviewed:boolean;
 /** Annual depreciation on the legally limited basis, before annual cap and use share.
  * A reviewed schedule is required; the cap is not used to invent a recovery period. */
 annualBeforeUseAndAnnualCap:ConfirmedMoney;};
export function reviewedAutomobileDepreciation2026(source:TaxSnapshot|undefined,a:{id:string;businessId:string;basis:ConfirmedMoney;priorBusinessDepreciation:ConfirmedMoney;businessUseBps:number;automobileReview?:AutomobileReview2026}){
 const pending:string[]=[],base={...candidateStatus,ruleVersion:rules.id,assetId:a.id,businessId:a.businessId,pending,deduction:null as ReturnType<typeof exact>|null,remainingBasis:null as ReturnType<typeof exact>|null};
 const r=a.automobileReview;
 if(!source||source.year!==2026||!r||!r.ordinaryOwnedPassengerCarNoLeaseSellerOrSpecialRegimeReviewed||!r.limitedBasisAndAnnualScheduleReviewed||!r.priorAllowedDepreciationAndStableUseReviewed||!r.annualBeforeUseAndAnnualCap.verified||!r.certificateLineId.trim())return {...base,pending:['asset-automobile-life-and-special-rules']};
 const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt);
 if(docs.length!==1||docs[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt))return {...base,pending:['asset-automobile-current-schedule']};
 const limited=minimum(rational(money(a.basis.cents)),rational(BigInt(rules.depreciation.automobileLifetimeCapCents))),share=rational(limited.n*BigInt(a.businessUseBps),limited.d*10000n),prior=rational(money(a.priorBusinessDepreciation.cents)),annual=money(r.annualBeforeUseAndAnnualCap.cents);
 if(prior.n*share.d>share.n*prior.d||annual*limited.d>limited.n)return {...base,pending:['asset-automobile-basis-history']};
 const remaining=minus(share,prior),gross=minimum(rational(annual),rational(BigInt(rules.depreciation.automobileAnnualCapCents))),deduction=minimum(rational(gross.n*BigInt(a.businessUseBps),gross.d*10000n),remaining);
 return {...base,deduction:exact(deduction),remainingBasis:exact(minus(remaining,deduction))};
}
