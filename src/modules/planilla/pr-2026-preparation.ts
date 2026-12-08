import {compareReviewedPreferentialRates2026} from './pr-2026-preferential-rates';
import {limitCurrentCapitalLoss2026} from './pr-2026-capital-loss-limit';
import {compareCapitalPreference2026} from './pr-2026-capital-preference';
import {paymentReferences2026} from './pr-2026-payment-evidence';
import {preparePr2026MarriedBusinesses,type MarriedBusinessFacts} from './pr-2026-married-business';
import {UserInputError} from '../../core/errors';
import {preparePr2026AnnexWorkpaper,simulatePr2026FromWorkpaper} from './pr-2026-annex-workpaper';
import {preparePr2026Deductions} from './pr-2026-deduction-workpaper';
import type {ConfirmedMoney,CoreCandidateInput} from './pr-core-candidate';
import {preparePr2026BusinessAdjustments,type BusinessAdjustmentFacts} from './pr-2026-business-workpaper';
import {preparePr2026Pensions,type PensionReviewFacts} from './pr-2026-pensions';
import {money,safe} from './pr-2026-exact';
import {applyPr2026ForeignCredits,applyPr2026PreviousAlternativeCredit,type PreviousAlternativeCreditFacts} from './pr-2026-alternative-credits';
import {preparePr2026PersonalA,type PersonalScheduleAFacts} from './pr-2026-personal-schedule-a';
import {preparePr2026Education,type EducationFacts} from './pr-2026-education';
import {preparePr2026StudentPrincipal,preparePr2026Casualties,type StudentPrincipalFacts,type CasualtyFacts} from './pr-2026-special-deductions';

type WorkingFacts=Omit<CoreCandidateInput,'year'|'method'|'grossForReduction'|'taxableNet'|'personalAndDependentExemptions'> & {
 grossBasisMatchesLedger:boolean;
 /** Explicitly reviewed regular AGI, not deposits or ledger operating profit. */
 adjustedGrossIncome:ConfirmedMoney;
 otherAllowedPersonalDeductions:ConfirmedMoney;
};
/** Read-only calculation entry point for the reviewed live estimate and controlled cases.
 * Connects existing source records, versioned reviews and regular/CBA calculations.
 */
export function preparePr2026ControlledCase(input:{
 source:Parameters<typeof preparePr2026AnnexWorkpaper>[0];
 assignments:Parameters<typeof preparePr2026AnnexWorkpaper>[1];
 sourceBackedNonTaxableIncomeCents?:number;
 sourceBackedDeferredObligationReviewed?:boolean;
 answers?:Parameters<typeof preparePr2026AnnexWorkpaper>[2];
 deductions:Parameters<typeof preparePr2026Deductions>[0];
 facts:WorkingFacts;
 businessAdjustments?:BusinessAdjustmentFacts;
 marriedBusinesses?:MarriedBusinessFacts;
 pensions?:PensionReviewFacts;
 foreignCreditReview?:{regular:Parameters<typeof applyPr2026ForeignCredits>[1];alternative:Parameters<typeof applyPr2026ForeignCredits>[2]};
 previousAlternativeCreditReview?:PreviousAlternativeCreditFacts;
 personalScheduleA?:PersonalScheduleAFacts;
 educationReview?:EducationFacts;
 studentPrincipalReview?:StudentPrincipalFacts;
 casualtyReview?:CasualtyFacts;
}) {
 const annexes=preparePr2026AnnexWorkpaper(input.source,input.assignments,input.answers);
 const deductions=preparePr2026Deductions({...input.deductions,source:input.source});
 const pending=[...annexes.pending,...deductions.pending];
 const studentPrincipal=input.studentPrincipalReview?preparePr2026StudentPrincipal(input.source,annexes,input.studentPrincipalReview):null;
 const casualties=input.casualtyReview?preparePr2026Casualties(input.source,input.casualtyReview):null;
 for(const [facts,result] of [[input.studentPrincipalReview,studentPrincipal],[input.casualtyReview,casualties]] as const){
  if(facts&&result){pending.push(...result.pending);if(facts.filingStatus!==input.deductions.exemptions.status)pending.push('special-A-filing-reconciliation');if(input.facts.otherAllowedPersonalDeductions.verified!==true||input.facts.otherAllowedPersonalDeductions.cents!==0)pending.push('special-A-generic-double-use-review');if(result.additionalDeduction&&result.additionalDeduction.denominator!=='1')pending.push('special-A-official-rounding-required');}
 }
 const education=input.educationReview?preparePr2026Education(input.source,input.educationReview):null;
 if(education){
  pending.push(...education.pending);
  if(input.educationReview!.filingStatus!==input.deductions.exemptions.status)pending.push('education-filing-reconciliation');
  if(input.facts.otherAllowedPersonalDeductions.verified!==true||input.facts.otherAllowedPersonalDeductions.cents!==0)pending.push('education-other-deductions-double-use-review');
 }
 const personalScheduleA=input.personalScheduleA?preparePr2026PersonalA(input.source,annexes,input.personalScheduleA):null;
 if(personalScheduleA){
  pending.push(...personalScheduleA.pending);
  if(personalScheduleA.currentAgiCents!==input.facts.adjustedGrossIncome.cents)pending.push('personal-A-AGI-reconciliation');
  if(input.personalScheduleA!.filingStatus!==input.deductions.exemptions.status)pending.push('personal-A-filing-reconciliation');
  if(input.facts.otherAllowedPersonalDeductions.verified!==true||input.facts.otherAllowedPersonalDeductions.cents!==0)pending.push('personal-A-other-deductions-double-use-review');
  if(personalScheduleA.additionalDeduction&&personalScheduleA.additionalDeduction.denominator!=='1')pending.push('personal-A-official-rounding-required');
  if(education&&personalScheduleA.usedMovementIds.some(id=>education.usedMovementIds.includes(id)))pending.push('education-personal-A-payment-double-use');
  if(studentPrincipal&&studentPrincipal.pending.length===0&&personalScheduleA.pending.length===0&&input.studentPrincipalReview)for(const c of input.personalScheduleA!.claims){
   const ids=new Set(paymentReferences2026(c).map(r=>r.movementId)),principal=input.studentPrincipalReview.payments.filter(p=>ids.has(p.movementId));
   const paid=input.source.movements.filter(m=>ids.has(m.id)&&!m.deletedAt).reduce((n,m)=>n+BigInt(m.amountCents),0n);
   if(principal.length&&(c.kind!=='student-interest'||principal.reduce((n,p)=>n+BigInt(p.principal.cents),BigInt(c.amount.cents))>paid))pending.push('student-principal-interest-payment-reconciliation');
  }
 }
 // A certificate cannot silently support deductions in unrelated schedules. Combined
 // student principal/interest is the one supported split, reconciled to the same payment.
 const shares=(a:{usedDocumentIds:string[]}|null,b:{usedDocumentIds:string[]}|null)=>a?.usedDocumentIds.some(id=>b?.usedDocumentIds.includes(id))??false;
 if([casualties,education,personalScheduleA,studentPrincipal].some(r=>shares(deductions.employerCoordination,r)))pending.push('IRA-employer-certificate-deduction-double-use-review');
 if(shares(casualties,education)||shares(casualties,personalScheduleA)||shares(casualties,studentPrincipal)||shares(education,personalScheduleA)||shares(education,studentPrincipal))pending.push('deduction-cross-schedule-evidence-reuse');
 if(studentPrincipal&&personalScheduleA&&shares(studentPrincipal,personalScheduleA)){
  for(const id of studentPrincipal.usedDocumentIds.filter(id=>personalScheduleA.usedDocumentIds.includes(id))){
   const payments=input.studentPrincipalReview!.payments.filter(p=>p.documentId===id);
   const claims=input.personalScheduleA!.claims.filter(c=>c.documentId===id);
   if(claims.some(c=>c.kind!=='student-interest'||!payments.some(p=>paymentReferences2026(c).some(r=>r.movementId===p.movementId)))||payments.some(p=>!claims.some(c=>paymentReferences2026(c).some(r=>r.movementId===p.movementId))))pending.push('student-principal-interest-certificate-reconciliation');
  }
 }
 const ordinaryRetirement=safe(annexes.activities.filter(a=>['ordinary-retirement','ordinary-capital'].includes(a.activity)).reduce((n,a)=>n+BigInt(a.grossCents),0n));
 if(annexes.activities.some(a=>a.activity==='ordinary-capital')&&(input.businessAdjustments||input.marriedBusinesses))pending.push('capital-short-business-combination');
 if(ordinaryRetirement&&input.facts.onlySalaryOrQualifyingPension!==false)pending.push('IRA-ordinary-withdrawal-alternative-scope');
 const pensions=input.pensions?preparePr2026Pensions(input.source,annexes,input.pensions):null;
 if(pensions){
  pending.push(...pensions.pending);
  if(pensions.byPerson.length>2||(pensions.byPerson.length>1&&input.deductions.exemptions.status!=='joint'))pending.push('pension-filing-persons-review');
 }
 else if(annexes.activities.some(a=>a.activity==='pension'))pending.push('pension-eligibility-review-required');
 if(input.marriedBusinesses&&(input.businessAdjustments||input.deductions.exemptions.status!=='joint'))pending.push('married-business-conflicting-preparation');
 const marriedBusinesses=input.marriedBusinesses?preparePr2026MarriedBusinesses(input.source,input.assignments,input.answers,input.marriedBusinesses):null;
 const businessBase=marriedBusinesses??(input.businessAdjustments?preparePr2026BusinessAdjustments(annexes,{...input.businessAdjustments,qualifyingPensionTaxable:pensions?.taxableCents!==null&&pensions?.taxableCents!==undefined&&pensions.pending.length===0?{cents:pensions.taxableCents,verified:true}:undefined},input.source):null);
 // Business allocations retain only each owner's business result. H/IE separately
 // assigns each pension exemption once. Add its taxable total only to the
 // household reconciliation; never treat pensions as business profit or IRA pay.
 const business=marriedBusinesses&&pensions&&pensions.pending.length===0&&pensions.taxableCents!==null?{...marriedBusinesses,
  adjustedGrossCandidateCents:marriedBusinesses.adjustedGrossCandidateCents===null?null:safe(money(marriedBusinesses.adjustedGrossCandidateCents)+money(pensions.taxableCents)),
  grossForReductionCents:marriedBusinesses.grossForReductionCents===null?null:safe(money(marriedBusinesses.grossForReductionCents)+money(pensions.taxableCents)),
 }:businessBase;
 let pensionOnlyGross:number|null=null;
 let capitalLossLimit:ReturnType<typeof limitCurrentCapitalLoss2026>|null=null;
 const capitalLoss=input.source.reviewedCurrentCapitalLoss;
 if(capitalLoss){
  const realized=(input.source.reviewedCapitalIncomeViews??[]).reduce((n,v)=>n+BigInt(v.realizedGainCents??0),0n),m=input.source.movements.find(m=>m.id===capitalLoss.aggregateMovementId&&!m.deletedAt);
  if(!Number.isSafeInteger(capitalLoss.excessCents)||capitalLoss.excessCents<=0||realized!==-BigInt(capitalLoss.excessCents)||!m||m.grossCents!==0||!input.assignments.some(a=>a.movementId===m.id&&a.movementVersion===m.version&&a.activity==='ordinary-capital'))pending.push('capital-loss-limit-current-source');
  else if(business||personalScheduleA||education||studentPrincipal||casualties||input.facts.otherAllowedPersonalDeductions.cents!==0||input.foreignCreditReview||input.previousAlternativeCreditReview)pending.push('capital-loss-limit-deduction-credit-coordination');
  else if(deductions.exemptions&&deductions.medical&&input.deductions.medical.unreimbursedEligibleExpenses.verified&&deductions.iraDeductionCents!==null&&(!pensions||pensions.pending.length===0&&pensions.taxableCents!==null)){
   const withoutCapital=safe(money(annexes.activities.find(a=>a.activity==='salary')?.grossCents??0)+money(pensions?.taxableCents??0)+money(ordinaryRetirement));
   const e=deductions.exemptions;
   capitalLossLimit=limitCurrentCapitalLoss2026({excessCents:capitalLoss.excessCents,agiWithoutCapitalCents:withoutCapital,medicalExpensesCents:input.deductions.medical.unreimbursedEligibleExpenses.cents,iraDeductionCents:deductions.iraDeductionCents,exemptionsCents:safe(BigInt(e.personalCents)+BigInt(e.dependentCents)+BigInt(e.veteranCents))});pending.push(...capitalLossLimit.pending);
  }else pending.push('capital-loss-limit-complete-deductions');
 }
 const currentCapitalDeduction=capitalLossLimit?.deductionCents??0;
 if(pensions&&!business&&pensions.pending.length===0&&pensions.taxableCents!==null){
  if(annexes.activities.some(a=>!['salary','pension','ordinary-retirement','ordinary-capital'].includes(a.activity)))pending.push('pension-business-adjustments-required');
  pensionOnlyGross=safe(money(annexes.activities.find(a=>a.activity==='salary')?.grossCents??0)+money(pensions.taxableCents)+money(ordinaryRetirement)-money(currentCapitalDeduction));
  if(pensionOnlyGross!==input.facts.adjustedGrossIncome.cents)pending.push('pension-AGI-reconciliation');
  if(!capitalLoss&&input.facts.onlySalaryOrQualifyingPension!==!ordinaryRetirement)pending.push('pension-only-scope-review');
 }
 if(!pensions&&!business&&annexes.activities.some(a=>['ordinary-retirement','ordinary-capital'].includes(a.activity))){
  pensionOnlyGross=safe(money(annexes.activities.find(a=>a.activity==='salary')?.grossCents??0)+money(ordinaryRetirement)-money(currentCapitalDeduction));
  if(annexes.activities.some(a=>!['salary','ordinary-retirement','ordinary-capital'].includes(a.activity))||pensionOnlyGross!==input.facts.adjustedGrossIncome.cents)pending.push('IRA-ordinary-withdrawal-AGI-reconciliation');
 }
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
 let capitalPreference:ReturnType<typeof compareCapitalPreference2026>|null=null;
 if(!pending.length&&deductions.exemptions&&deductions.medical&&deductions.iraDeductionCents!==null){
  const e=deductions.exemptions;
  const total=BigInt(e.personalCents)+BigInt(e.dependentCents)+BigInt(e.veteranCents)+BigInt(deductions.medical.numerator)+BigInt(deductions.iraDeductionCents)+BigInt(facts.otherAllowedPersonalDeductions.cents)+BigInt(personalScheduleA?.additionalDeduction?.numerator??'0')+BigInt(education?.deductionCents??0)+BigInt(studentPrincipal?.additionalDeduction?.numerator??'0')+BigInt(casualties?.additionalDeduction?.numerator??'0');
  const net=BigInt(facts.adjustedGrossIncome.cents)-total;
  const reviewedGross=business?.grossForReductionCents??pensionOnlyGross;
  const verifiedNoTaxableIncome=(!!input.sourceBackedNonTaxableIncomeCents&&input.sourceBackedNonTaxableIncomeCents>0||input.sourceBackedDeferredObligationReviewed===true)&&facts.adjustedGrossIncome.verified&&facts.adjustedGrossIncome.cents===0&&annexes.totals.grossCents===0&&!input.source.movements.some(m=>m.kind==='income'&&!m.deletedAt&&m.date.startsWith('2026-')&&m.grossCents!==0);
  core=simulatePr2026FromWorkpaper(annexes,{...facts,verifiedNoTaxableIncome,deferredAdjustmentsReviewed:business!==null&&business.pending.length===0,reviewedGrossForReduction:reviewedGross!==null&&reviewedGross!==undefined?{cents:reviewedGross,verified:true}:undefined,method:'regular',taxableNet:{cents:Number(net>0n?net:0n),verified:true},personalAndDependentExemptions:{cents:e.gradualCapExemptionsCents,verified:true}});
  const preferredGain=(input.source.reviewedCapitalIncomeViews??[]).reduce((n,v)=>n+BigInt(v.longTermGainCents??0),0n);
  const iraPreferred=(input.source.reviewedIraIncomeViews??[]).filter(v=>v.preferentialRateBasisPoints===1000).reduce((n,v)=>n+BigInt(v.taxableCents),0n);
  if(preferredGain+iraPreferred>0n){
   if(personalScheduleA||education||studentPrincipal||casualties||facts.otherAllowedPersonalDeductions.cents!==0||input.foreignCreditReview||input.previousAlternativeCreditReview)pending.push('capital-preference-deduction-credit-coordination');
   else if(core&&'exact' in core){
    const preferenceInput:CoreCandidateInput={...facts,year:2026,method:'regular',taxableNet:{cents:safe(net>0n?net:0n),verified:true},grossForReduction:{cents:reviewedGross??annexes.totals.grossCents,verified:true},personalAndDependentExemptions:{cents:e.gradualCapExemptionsCents,verified:true}};
    const personalDeductions=safe(BigInt(deductions.medical.numerator)+BigInt(deductions.iraDeductionCents)),exemptions=safe(BigInt(e.personalCents)+BigInt(e.dependentCents)+BigInt(e.veteranCents));
    capitalPreference=iraPreferred>0n?compareReviewedPreferentialRates2026(preferenceInput,facts.adjustedGrossIncome.cents,[{rateBasisPoints:1000,incomeCents:safe(iraPreferred)},...preferredGain>0n?[{rateBasisPoints:1500 as const,incomeCents:safe(preferredGain)}]:[]],personalDeductions,exemptions):compareCapitalPreference2026(preferenceInput,facts.adjustedGrossIncome.cents,safe(preferredGain),personalDeductions,exemptions);
    pending.push(...capitalPreference.pending);if(!capitalPreference.pending.length)core=capitalPreference.core;
   }
  }
 }
 let foreignCredits:ReturnType<typeof applyPr2026ForeignCredits>|null=null;
 let previousAlternativeCredit:ReturnType<typeof applyPr2026PreviousAlternativeCredit>|null=null;
 if(input.foreignCreditReview){
  if(core&&'exact' in core){foreignCredits=applyPr2026ForeignCredits(core,input.foreignCreditReview.regular,input.foreignCreditReview.alternative);pending.push(...foreignCredits.pending);core=foreignCredits.core;}
  else pending.push('foreign-credit-core-unavailable');
 }
 if(input.previousAlternativeCreditReview){
  if(core&&'exact' in core){previousAlternativeCredit=applyPr2026PreviousAlternativeCredit(core,input.previousAlternativeCreditReview);pending.push(...previousAlternativeCredit.pending);core=previousAlternativeCredit.core;}
  else pending.push('prior-CBA-core-unavailable');
 }
 return {year:2026,annexes,deductions,capitalPreference,capitalLossLimit,business,marriedBusinesses,pensions,personalScheduleA,education,studentPrincipal,casualties,foreignCredits,previousAlternativeCredit,core,pending:[...new Set(pending)],withholdingForReviewCents:annexes.totals.withheldCents,
 finalAmountCents:null,officialTransfers:null,productionEnabled:false as const,filingReady:false as const};
}
