import type {ConfirmedMoney,ExactCents} from './pr-core-candidate';
import {PR_2026_BUSINESS_RULES as rules} from './pr-2026-business-rules';
import {candidateStatus,exact,money,safe,rational,minimum,maximum,minus,plus,parseExact} from './pr-2026-exact';
import type {preparePr2026ControlledCase} from './pr-2026-preparation';

/** Regular foreign credit, Code 1051.01(b), not the distinct CBA foreign credit.
 * Country aggregates must already remove overlapping federal/state tax and excluded income.
 * Refunds, treaty sourcing, carryovers and dual-resident/remote-worker cases require separate review.
 */
export function candidateForeignCredit2026(f:{
 year:number;residentCitizenAndElectionReviewed:boolean;ordinaryScopeReviewed:boolean;
 taxBeforeCredit:{value:ExactCents;verified:boolean};totalNet:ConfirmedMoney;foreignNet:ConfirmedMoney;
 countries:{country:string;eligibleNet:ConfirmedMoney;eligibleIncomeTax:ConfirmedMoney}[];
}){
 const pending:string[]=[];
 const base={...candidateStatus,ruleVersion:rules.id,pending,credit:null as ExactCents|null,byCountry:[] as {country:string;limit:ExactCents;credit:ExactCents}[],overallLimit:null as ExactCents|null};
 if(f.year!==2026||!f.residentCitizenAndElectionReviewed||!f.ordinaryScopeReviewed)pending.push('foreign-credit-scope');
 if(!f.taxBeforeCredit.verified||!f.totalNet.verified||!f.foreignNet.verified)pending.push('foreign-credit-bases');
 const seen=new Set<string>();
 for(const c of f.countries){
  if(!/^[A-Z]{2}$/.test(c.country)||c.country==='PR'||seen.has(c.country)||!c.eligibleNet.verified||!c.eligibleIncomeTax.verified)pending.push(`foreign-credit-country:${c.country}`);
  seen.add(c.country);
 }
 if(pending.length)return base;
 const tax=parseExact(f.taxBeforeCredit.value),total=money(f.totalNet.cents),foreign=money(f.foreignNet.cents);
 if(tax.n<0n||total===0n||foreign>total){pending.push('foreign-credit-invalid-basis');return base;}
 let countriesNet=0n;
 let sum=rational(0n);
 const byCountry=f.countries.map(c=>{
  const net=money(c.eligibleNet.cents),paid=money(c.eligibleIncomeTax.cents);countriesNet+=net;
  const limit=rational(tax.n*net,tax.d*total);
  const credit=minimum(rational(paid),limit);sum=plus(sum,credit);
  return {country:c.country,limit:exact(limit),credit:exact(credit)};
 });
 if(countriesNet!==foreign){pending.push('foreign-credit-country-net-reconciliation');return base;}
 const overall=rational(tax.n*foreign,tax.d*total);
 return {...base,credit:exact(minimum(sum,overall)),byCountry,overallLimit:exact(overall)};
}

export type ReviewedCreditProgram2026='other-reviewed'|'earned-income'|'senior-481.1'|'pension-481.1';
export type ReviewedTaxCredit={program?:ReviewedCreditProgram2026;id:string;year:number;evidenceId:string;amount:ConfirmedMoney;kind:'nonrefundable'|'refundable';eligibilityAndLimitReviewed:boolean};
export type ReviewedTaxPayment={id:string;year:number;evidenceId:string;amount:ConfirmedMoney;kind:'withholding'|'estimated'|'extension'|'prior-year-overpayment';appliedToThisYearReviewed:boolean};
/** B/B2 arithmetic only: reviewed eligible credits/payments, not automatic credit eligibility.
 * A voucher cannot count once as withholding and again as a credit or estimated payment.
 */
export function candidateCreditsAndPayments2026(f:{
 year:number;completeCreditsAndPaymentsReviewed:boolean;
 liabilityBeforeTheseCredits:{value:ExactCents;verified:boolean};
 credits:ReviewedTaxCredit[];payments:ReviewedTaxPayment[];
}){
 const pending:string[]=[];
 const base={...candidateStatus,ruleVersion:rules.id,pending,liabilityAfterNonrefundableCredits:null as ExactCents|null,nonrefundableUsed:null as ExactCents|null,unappliedNonrefundable:null as ExactCents|null,paymentsCents:null as number|null,refundableCreditsCents:null as number|null,balanceDueCandidate:null as ExactCents|null,overpaymentCandidate:null as ExactCents|null};
 if(f.year!==2026||!f.completeCreditsAndPaymentsReviewed||!f.liabilityBeforeTheseCredits.verified)pending.push('settlement-scope-completeness');
 const ids=new Set<string>(),evidence=new Set<string>();
 let nonrefundable=0n,refundable=0n,payments=0n;
 for(const item of [...f.credits,...f.payments]){
  if(item.year!==2026||!item.id.trim()||!item.evidenceId.trim()||ids.has(item.id)||evidence.has(item.evidenceId)||!item.amount.verified){pending.push(`settlement-evidence:${item.id}`);continue;}
  ids.add(item.id);evidence.add(item.evidenceId);
  const amount=money(item.amount.cents);
  if('eligibilityAndLimitReviewed' in item){
   if(item.program==='earned-income'){pending.push('credit-earned-income-2026-verified-rule-required');continue;}
   if(item.program==='senior-481.1'||item.program==='pension-481.1'){pending.push('credit-separate-form-481.1-required');continue;}
   if(item.program!==undefined&&item.program!=='other-reviewed'){pending.push('credit-program-not-supported');continue;}
   if(!item.eligibilityAndLimitReviewed||!['nonrefundable','refundable'].includes(item.kind)){pending.push(`credit-eligibility:${item.id}`);continue;}
   if(item.kind==='nonrefundable')nonrefundable+=amount;else refundable+=amount;
  }else{
   if(!item.appliedToThisYearReviewed||!['withholding','estimated','extension','prior-year-overpayment'].includes(item.kind)){pending.push(`payment-year-allocation:${item.id}`);continue;}
   payments+=amount;
  }
 }
 if(pending.length)return base;
 const liability=parseExact(f.liabilityBeforeTheseCredits.value);
 if(liability.n<0n){pending.push('settlement-negative-liability');return base;}
 const used=minimum(liability,rational(nonrefundable)),after=minus(liability,used);
 const balance=minus(after,rational(payments+refundable));
 return {...base,liabilityAfterNonrefundableCredits:exact(after),nonrefundableUsed:exact(used),unappliedNonrefundable:exact(minus(rational(nonrefundable),used)),paymentsCents:safe(payments),refundableCreditsCents:safe(refundable),balanceDueCandidate:exact(maximum(balance,rational(0n))),overpaymentCandidate:exact(maximum(minus(rational(0n),balance),rational(0n)))};
}

/** Connect the already-computed laboratory liability and reconcile actual ledger withholding.
 * Adding estimated payments must not repeat a withholding already recorded in the ledger.
 */
export function settlePr2026ControlledCase(prepared:ReturnType<typeof preparePr2026ControlledCase>,review:{completeCreditsAndPaymentsReviewed:boolean;alreadyAppliedCoreCreditsExcludedReviewed?:boolean;credits:ReviewedTaxCredit[];payments:ReviewedTaxPayment[]}){
 const liability=prepared.core&&'exact' in prepared.core?prepared.core.exact.liabilityBeforeOtherCredits:null;
 const withholding=review.payments.filter(p=>p.kind==='withholding'&&p.year===2026&&p.amount.verified).reduce((n,p)=>n+money(p.amount.cents),0n);
 const reconciled=withholding===money(prepared.withholdingForReviewCents);
 const coreCreditReview=!(prepared.core&&'exact' in prepared.core&&(prepared.core.foreignCreditsApplied||prepared.core.previousAlternativeCreditApplied))||review.alreadyAppliedCoreCreditsExcludedReviewed===true;
 const personalDeductionOverlap=review.credits.some(c=>prepared.personalScheduleA?.usedDocumentIds.includes(c.evidenceId)||prepared.education?.usedDocumentIds.includes(c.evidenceId)||prepared.studentPrincipal?.usedDocumentIds.includes(c.evidenceId)||prepared.casualties?.usedDocumentIds.includes(c.evidenceId));
 const ready=prepared.pending.length===0&&prepared.core?.status==='candidate-computed'&&liability!==null&&liability!==undefined&&reconciled&&coreCreditReview&&!personalDeductionOverlap;
 const result=candidateCreditsAndPayments2026({year:2026,completeCreditsAndPaymentsReviewed:review.completeCreditsAndPaymentsReviewed&&ready,liabilityBeforeTheseCredits:{value:liability??exact(rational(0n)),verified:ready},credits:review.credits,payments:review.payments});
 return {...result,pending:[...new Set([...prepared.pending,...result.pending,...(!reconciled?['settlement-ledger-withholding-reconciliation']:[]),...(!coreCreditReview?['settlement-core-credits-exclusion-review']:[]),...(personalDeductionOverlap?['settlement-personal-A-credit-double-use']:[])])],remaining:['Official 2026 rounding and mapping','Complete eligibility/credits scope validation','Owner approval']};
}
