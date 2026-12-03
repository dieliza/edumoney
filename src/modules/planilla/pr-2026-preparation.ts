import {UserInputError} from '../../core/errors';
import {preparePr2026AnnexWorkpaper,simulatePr2026FromWorkpaper} from './pr-2026-annex-workpaper';
import {preparePr2026Deductions} from './pr-2026-deduction-workpaper';
import type {ConfirmedMoney,CoreCandidateInput} from './pr-core-candidate';
import {preparePr2026BusinessAdjustments,type BusinessAdjustmentFacts} from './pr-2026-business-workpaper';

type WorkingFacts=Omit<CoreCandidateInput,'year'|'method'|'grossForReduction'|'taxableNet'|'personalAndDependentExemptions'> & {
 grossBasisMatchesLedger:boolean;
 /** Explicitly reviewed regular AGI, not deposits or ledger operating profit. */
 adjustedGrossIncome:ConfirmedMoney;
 otherAllowedPersonalDeductions:ConfirmedMoney;
};
/** Single read-only laboratory entry point. Connects the existing ledger, versioned reviews,
 * A/A1 working deductions and the candidate regular/CBA engine. No live services import it.
 */
export function preparePr2026ControlledCase(input:{
 source:Parameters<typeof preparePr2026AnnexWorkpaper>[0];
 assignments:Parameters<typeof preparePr2026AnnexWorkpaper>[1];
 answers?:Parameters<typeof preparePr2026AnnexWorkpaper>[2];
 deductions:Parameters<typeof preparePr2026Deductions>[0];
 facts:WorkingFacts;
 businessAdjustments?:BusinessAdjustmentFacts;
}) {
 const annexes=preparePr2026AnnexWorkpaper(input.source,input.assignments,input.answers);
 const deductions=preparePr2026Deductions(input.deductions);
 const pending=[...annexes.pending,...deductions.pending];
 const business=input.businessAdjustments?preparePr2026BusinessAdjustments(annexes,input.businessAdjustments):null;
 if(business){
  pending.push(...business.pending);
  if(input.facts.onlySalaryOrQualifyingPension!==false)pending.push('business-alternative-tax-scope');
  if(business.adjustedGrossCandidateCents!==input.facts.adjustedGrossIncome.cents)pending.push('business-AGI-reconciliation');
 }else if(annexes.deferredCosts.length)pending.push('business-inventory-and-capital-adjustments-required');
 const {facts}=input;
 for(const value of [facts.adjustedGrossIncome,facts.otherAllowedPersonalDeductions]){
  if(!value.verified)pending.push('review-AGI-and-other-deductions');
  else if(!Number.isSafeInteger(value.cents)||value.cents<0)throw new UserInputError('Base contributiva fuera del rango seguro.');
 }
 if(facts.adjustedGrossIncome.cents!==input.deductions.medical.adjustedGrossIncome.cents)pending.push('inconsistent-medical-AGI');
 if(deductions.medical&&deductions.medical.denominator!=='1')pending.push('official-rounding-required-for-medical-deduction');
 let core:ReturnType<typeof simulatePr2026FromWorkpaper>|null=null;
 if(!pending.length&&deductions.exemptions&&deductions.medical&&deductions.iraDeductionCents!==null){
  const e=deductions.exemptions;
  const total=BigInt(e.personalCents)+BigInt(e.dependentCents)+BigInt(e.veteranCents)+BigInt(deductions.medical.numerator)+BigInt(deductions.iraDeductionCents)+BigInt(facts.otherAllowedPersonalDeductions.cents);
  const net=BigInt(facts.adjustedGrossIncome.cents)-total;
  core=simulatePr2026FromWorkpaper(annexes,{...facts,deferredAdjustmentsReviewed:business!==null&&business.pending.length===0,reviewedGrossForReduction:business?.grossForReductionCents!==null&&business?.grossForReductionCents!==undefined?{cents:business.grossForReductionCents,verified:true}:undefined,method:'regular',taxableNet:{cents:Number(net>0n?net:0n),verified:true},personalAndDependentExemptions:{cents:e.gradualCapExemptionsCents,verified:true}});
 }
 return {year:2026,annexes,deductions,business,core,pending:[...new Set(pending)],withholdingForReviewCents:annexes.totals.withheldCents,
 finalAmountCents:null,officialTransfers:null,productionEnabled:false as const,filingReady:false as const};
}
