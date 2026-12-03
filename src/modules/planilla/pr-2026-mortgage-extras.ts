import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney,ExactCents} from './pr-core-candidate';
import {exact,rational,parseExact,money,plus} from './pr-2026-exact';

type Proof={documentId:string;documentVersion:number};
export type NonBorrowerMortgageReview={year:number;claimantId:string;loanId:string;
 fullySecuredQualifiedResidentialLoanReviewed:boolean;legalOwnerOrForeclosureExposureReviewed:boolean;allAnnualPaymentsDirectAndLoanIdentityReviewed:boolean;debtorAndCodebtorDidNotClaimReviewed:boolean;
 ownershipEvidence:Proof;annualPaymentsEvidence:Proof;noOtherClaimStatement:Proof;claimantSwornStatement:Proof;
 swornContents1033_15_a1GReviewed:boolean};
export type MortgageLoanEventReview={year:number;loanId:string;kind:'refinanced-from'|'refinanced-into'|'paid-off';relatedLoanId:string|null;eventDate:string;settlementProof:Proof;
 qualifiedCollateralAndUseReviewed:boolean;annualInterestOnlyNoPrincipalOrFeesReviewed:boolean;noCashOutMixedUseOrSpecialComponentReviewed:boolean;noForgivenDebtOrSpecialTaxEventReviewed:boolean};
export type MortgagePartialPeriodReview={startDate:string;endDate:string;institution2026Allocation:ConfirmedMoney;allocationProof:Proof;loanIdentityAndTaxYearReviewed:boolean};
export type MortgagePointsReview={year:number;loanId:string;kind:'paid'|'financed';amount:ConfirmedMoney;
 originalBorrowerPrimaryAcquisitionAnd4807AReviewed:boolean;interestOnlyBaseAndNoOtherClaimReviewed:boolean;cancelledOrSubstituteCheckReviewed:boolean;paymentProof:Proof;
 /** Only a reviewed lender monthly schedule, no guessed partial-month convention. */
 partialPeriodReview?:MortgagePartialPeriodReview;
 financing?:{startDate:string;termMonths:number;equalMonthlyScheduleNoSpecialEventReviewed:boolean;scheduleProof:Proof;previouslyDeducted:{value:ExactCents;verified:boolean}}};
export type MortgageExtrasClaim={documentId:string;amount:ConfirmedMoney;property:{role:string};ordinaryBorrowerSecurityAndUseReviewed:boolean;noPointsOrSpecialLoanReviewed:boolean;nonBorrowerReview?:NonBorrowerMortgageReview;pointsReview?:MortgagePointsReview;loanEventReview?:MortgageLoanEventReview};
const current=(s:TaxSnapshot,p:Proof)=>p.documentId.trim().length>0&&Number.isSafeInteger(p.documentVersion)&&p.documentVersion>0&&s.documents.filter(d=>d.id===p.documentId&&d.version===p.documentVersion&&!d.deletedAt).length===1&&s.documents.filter(d=>d.id===p.documentId&&!d.deletedAt).length===1&&!s.documents.some(d=>d.supersedesId===p.documentId&&!d.deletedAt);
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Evidence and exact allocation only. No SURI submission, PII extraction, bank transfer or tax-form mapping. */
export function reviewPr2026MortgageExtras(source:TaxSnapshot,c:MortgageExtrasClaim){
 const pending:string[]=[],documents=new Set<string>();let points=rational(0n),nonBorrowerEligible=false;
 let documentedPartialAllocation:ExactCents|null=null;
 const event=c.loanEventReview;
 if(event){
  if(event.year!==2026||!event.loanId.trim()||!validDate(event.eventDate)||!event.eventDate.startsWith('2026-')||!['refinanced-from','refinanced-into','paid-off'].includes(event.kind)||!event.qualifiedCollateralAndUseReviewed||!event.annualInterestOnlyNoPrincipalOrFeesReviewed||!event.noCashOutMixedUseOrSpecialComponentReviewed||!event.noForgivenDebtOrSpecialTaxEventReviewed)pending.push('mortgage-loan-event-eligibility');
  if(event.kind==='paid-off'?event.relatedLoanId!==null:(!event.relatedLoanId?.trim()||event.relatedLoanId===event.loanId))pending.push('mortgage-loan-event-identity');
  if(!current(source,event.settlementProof))pending.push('mortgage-loan-event-current-settlement');
  if(c.pointsReview&&c.pointsReview.loanId!==event.loanId||c.nonBorrowerReview&&c.nonBorrowerReview.loanId!==event.loanId)pending.push('mortgage-loan-event-identity');
  documents.add(event.settlementProof.documentId);
  if(c.pointsReview)pending.push('mortgage-points-loan-event-tax-treatment-unverified');
 }
 const n=c.nonBorrowerReview;
 if(n){
  if(n.year!==2026||!n.claimantId.trim()||!n.loanId.trim()||c.ordinaryBorrowerSecurityAndUseReviewed||!n.fullySecuredQualifiedResidentialLoanReviewed||!n.legalOwnerOrForeclosureExposureReviewed||!n.allAnnualPaymentsDirectAndLoanIdentityReviewed||!n.debtorAndCodebtorDidNotClaimReviewed||!n.swornContents1033_15_a1GReviewed)pending.push('mortgage-nonborrower-eligibility');
  const proofs=[n.ownershipEvidence,n.annualPaymentsEvidence,n.noOtherClaimStatement,n.claimantSwornStatement];
  if(proofs.some(p=>!current(source,p))||n.noOtherClaimStatement.documentId===c.documentId||n.claimantSwornStatement.documentId===c.documentId)pending.push('mortgage-nonborrower-current-evidence');
  for(const p of proofs)documents.add(p.documentId);
  nonBorrowerEligible=pending.length===0;
 }
 const p=c.pointsReview;
 if(p){
  if(p.year!==2026||!p.loanId.trim()||!['paid','financed'].includes(p.kind)||!p.amount.verified||!p.originalBorrowerPrimaryAcquisitionAnd4807AReviewed||!p.interestOnlyBaseAndNoOtherClaimReviewed||!p.cancelledOrSubstituteCheckReviewed||!c.ordinaryBorrowerSecurityAndUseReviewed||c.property.role!=='principal'||c.noPointsOrSpecialLoanReviewed||n)pending.push('mortgage-points-eligibility');
  if(!current(source,p.paymentProof))pending.push('mortgage-points-current-payment-proof');documents.add(p.paymentProof.documentId);
  if(p.amount.verified){
   const total=money(p.amount.cents);
   if(p.partialPeriodReview){
    const r=p.partialPeriodReview;
    if(p.kind!=='financed'||p.financing||!validDate(r.startDate)||!validDate(r.endDate)||r.startDate>=r.endDate||r.startDate>'2026-12-31'||r.endDate<='2026-01-01'||!r.loanIdentityAndTaxYearReviewed||!r.institution2026Allocation.verified||!current(source,r.allocationProof))pending.push('mortgage-points-partial-period-evidence');
    else {const amount=money(r.institution2026Allocation.cents);if(amount>total)pending.push('mortgage-points-partial-allocation-exceeds-original');else documentedPartialAllocation=exact(rational(amount));}
    documents.add(r.allocationProof.documentId);pending.push('mortgage-points-partial-period-tax-method-unverified');
   }
   else if(p.kind==='paid'){if(p.financing)pending.push('mortgage-points-paid-financed-conflict');points=rational(total);}
   else if(p.kind==='financed'){
    const f=p.financing;
    if(!f||!/^\d{4}-\d{2}-01$/.test(f.startDate)||!Number.isInteger(f.termMonths)||f.termMonths<1||f.termMonths>600||!f.equalMonthlyScheduleNoSpecialEventReviewed||!f.previouslyDeducted.verified){pending.push('mortgage-points-financing-schedule');}
    else{
     const year=Number(f.startDate.slice(0,4)),month=Number(f.startDate.slice(5,7));
     if(year<1901||year>2026||month<1||month>12||!current(source,f.scheduleProof))pending.push('mortgage-points-financing-schedule');
     else {
      const start=year*12+month-1,end=start+f.termMonths,taxStart=2026*12;
      const months=Math.max(0,Math.min(end,taxStart+12)-Math.max(start,taxStart));
      const earlierMonths=Math.max(0,Math.min(end,taxStart)-start);
      const previous=parseExact(f.previouslyDeducted.value),earlierMaximum=rational(total*BigInt(earlierMonths),BigInt(f.termMonths));
      if(previous.n<0n||previous.n*earlierMaximum.d>earlierMaximum.n*previous.d)pending.push('mortgage-points-prior-deduction-reconciliation');
      points=rational(total*BigInt(months),BigInt(f.termMonths));
      const used=plus(previous,points);if(used.n>total*used.d)pending.push('mortgage-points-total-reconciliation');
      documents.add(f.scheduleProof.documentId);
     }
    }
   }
  }
 }
 return {pending,points:exact(points),documentedPartialAllocation,nonBorrowerEligible,usedDocumentIds:[...documents]};
}
