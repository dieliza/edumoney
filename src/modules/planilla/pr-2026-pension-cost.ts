import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe,rational,minimum,maximum,minus} from './pr-2026-exact';
/** Ordinary statutory annuity only. One pension per person in this route; plan-specific
 * distribution order, transfers, survivors and lump sums require their own review.
 * Code 1031.01(b)(11)(A)(ii), coordinated with 1031.02(a)(13).
 */
export type PensionCostReview2026={
 documentId:string;documentVersion:number;certificateLineId:string;
 originalAfterTaxCost:ConfirmedMoney;unrecoveredCostAtStart:ConfirmedMoney;
 monthsReceived:number;
 oneOrdinaryPensionAndCompletePaymentsReviewed:boolean;
 statutoryRecoveryNoSpecialPlanOrderReviewed:boolean;
 priorRecoveryExemptionsAndTaxYearReviewed:boolean;
};
export function pensionCost2026(source:TaxSnapshot,review:PensionCostReview2026,grossCents:number,ordinaryExemptionCents:number){
 const pending:string[]=[],base={pending,recoveryCents:null as number|null,taxableCents:null as number|null,remainingCostCents:null as number|null};
 if(source.year!==2026||!review.oneOrdinaryPensionAndCompletePaymentsReviewed||!review.statutoryRecoveryNoSpecialPlanOrderReviewed||!review.priorRecoveryExemptionsAndTaxYearReviewed||!review.originalAfterTaxCost.verified||!review.unrecoveredCostAtStart.verified||!Number.isInteger(review.monthsReceived)||review.monthsReceived<1||review.monthsReceived>12||!review.certificateLineId.trim())return {...base,pending:['pension-cost-scope-history']};
 const docs=source.documents.filter(d=>d.id===review.documentId&&!d.deletedAt);
 if(docs.length!==1||docs[0].version!==review.documentVersion||source.documents.some(d=>d.supersedesId===review.documentId&&!d.deletedAt))return {...base,pending:['pension-cost-current-evidence']};
 const cost=money(review.originalAfterTaxCost.cents),remaining=money(review.unrecoveredCostAtStart.cents),gross=money(grossCents),exempt=money(ordinaryExemptionCents);
 if(remaining>cost||exempt>gross)return {...base,pending:['pension-cost-basis-reconciliation']};
 const afterExemption=rational(gross-exempt),floor=rational(cost*3n*BigInt(review.monthsReceived),1200n);
 const taxable=minimum(afterExemption,maximum(minus(afterExemption,rational(remaining)),floor));
 const recovery=minus(afterExemption,taxable);
 if(taxable.d!==1n||recovery.d!==1n)return {...base,pending:['pension-cost-official-rounding-needed']};
 return {...base,recoveryCents:safe(recovery.n),taxableCents:safe(taxable.n),remainingCostCents:safe(remaining-recovery.n)};
}
