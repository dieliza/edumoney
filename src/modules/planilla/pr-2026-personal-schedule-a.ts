import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {preparePr2026AnnexWorkpaper} from './pr-2026-annex-workpaper';
import {reviewPr2026MortgageExtras,type NonBorrowerMortgageReview,type MortgagePointsReview,type MortgageLoanEventReview} from './pr-2026-mortgage-extras';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,money,safe,rational,minimum,plus,exact,parseExact} from './pr-2026-exact';

export const PR_2026_PERSONAL_A_RULES={
 id:'PR-INDIVIDUAL-2026-personal-A.3',code:PR_2026_CANDIDATE.code,
 mortgage:{section:'1033.15(a)(1)(A),(C),(D)',capCents:3_500_000,incomeLimitBps:3000,exceptionAge:65,priorYears:3},
 charity:{section:'1033.15(a)(3)(B)(i)',cashLimitBps:5000},
 student:{section:'1033.15(a)(5)',principalDeductionImplemented:false},
 status:'pending-owner-approval',productionEnabled:false,
} as const;
type Payment={id:string;movementId:string;movementVersion:number;documentId:string;documentVersion:number;amount:ConfirmedMoney;taxYear2026Reviewed:boolean;notClaimedElsewhereReviewed:boolean};
export type PersonalAClaim=Payment & (
 {kind:'mortgage-interest';property:{id:string;role:'principal'|'second';locatedInPr:boolean;personalUseDays:number;marketRentalDays:number};ordinaryBorrowerSecurityAndUseReviewed:boolean;noPointsOrSpecialLoanReviewed:boolean;nonBorrowerReview?:NonBorrowerMortgageReview;pointsReview?:MortgagePointsReview;loanEventReview?:MortgageLoanEventReview}|
 {kind:'charitable-cash';recipientId:string;haciendaQualifiedAndPrServiceReviewed:boolean;cashGiftNoSpecialCreditReviewed:boolean}|
 {kind:'student-interest';student:'self'|'spouse'|'dependent';universityExpensesAndRelationshipReviewed:boolean;interestOnlyReviewed:boolean}
);
export type PersonalScheduleAFacts={
 year:number;filingStatus:'individual'|'joint'|'separate'|'optional';completeSupportedClaimsReviewed:boolean;
 filerBirthDates:string[];
 incomeYears:{year:number;agi:ConfirmedMoney;excludedIncome:ConfirmedMoney;exemptIncome:ConfirmedMoney;minorChildSupport:ConfirmedMoney}[];
 claims:PersonalAClaim[];
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Ordinary, reviewed personal deductions only. No ledger writes or inferred document amounts.
 * The same payment cannot be an operating expense and a personal deduction, or be used twice.
 */
export function preparePr2026PersonalA(source:TaxSnapshot,workpaper:ReturnType<typeof preparePr2026AnnexWorkpaper>,f:PersonalScheduleAFacts){
 const pending=[...workpaper.pending],seen=new Set<string>(),movements=new Set<string>(),properties=new Map<string,'principal'|'second'>();
 const base={...candidateStatus,ruleVersion:PR_2026_PERSONAL_A_RULES.id,pending,currentAgiCents:null as number|null,mortgage:null as ReturnType<typeof exact>|null,mortgageLimit:null as ReturnType<typeof exact>|null,charity:null as ReturnType<typeof exact>|null,charityExcessCents:null as number|null,studentInterestCents:null as number|null,additionalDeduction:null as ReturnType<typeof exact>|null,usedMovementIds:[] as string[],usedDocumentIds:[] as string[]};
 if(source.year!==2026||f.year!==2026||!f.completeSupportedClaimsReviewed||!['individual','joint'].includes(f.filingStatus))pending.push('personal-A-year-scope-filing');
 const agesValid=f.filerBirthDates.length===(f.filingStatus==='joint'?2:1)&&f.filerBirthDates.every(d=>validDate(d)&&d>='1901-01-01'&&d<='2026-12-31');
 if(!agesValid)pending.push('personal-A-filer-birth-dates');
 const ageException=agesValid&&f.filerBirthDates.some(d=>2026-Number(d.slice(0,4))>=PR_2026_PERSONAL_A_RULES.mortgage.exceptionAge);
 const income=new Map<number,{agi:bigint;modified:bigint}>();
 for(const y of f.incomeYears){
  if(!Number.isInteger(y.year)||y.year<2023||y.year>2026||income.has(y.year)){pending.push(`personal-A-income-year:${y.year}`);continue;}
  if(![y.agi,y.excludedIncome,y.exemptIncome,y.minorChildSupport].every(v=>v.verified)){pending.push(`personal-A-income-review:${y.year}`);continue;}
  const agi=money(y.agi.cents),modified=agi+money(y.excludedIncome.cents)+money(y.exemptIncome.cents)+money(y.minorChildSupport.cents);
  income.set(y.year,{agi,modified});
 }
 if(!income.has(2026))pending.push('personal-A-current-AGI');
 let housing=0n,gifts=0n,student=0n;let points=rational(0n);const extraDocuments=new Set<string>(),extraLoans=new Set<string>(),extraProofLoans=new Map<string,string>();
 for(const c of f.claims){
  if(!c.id.trim()||seen.has(c.id)||movements.has(c.movementId)||!c.amount.verified||!c.taxYear2026Reviewed||!c.notClaimedElsewhereReviewed){pending.push(`personal-A-claim:${c.id}`);continue;}
  seen.add(c.id);movements.add(c.movementId);
  const m=source.movements.find(m=>m.id===c.movementId&&!m.deletedAt&&m.date.startsWith('2026-'));
  const d=source.documents.find(d=>d.id===c.documentId&&d.version===c.documentVersion&&!d.deletedAt);
  if(!m||m.version!==c.movementVersion||!['expense','debt_payment'].includes(m.kind)||!d||(d.movementId!==null&&d.movementId!==m.id)||source.documents.some(next=>next.supersedesId===c.documentId&&!next.deletedAt)){pending.push(`personal-A-current-payment-evidence:${c.id}`);continue;}
  if(!validDate(m.date)||!m.date.startsWith('2026-')){pending.push(`personal-A-payment-date:${c.id}`);continue;}
  const amount=money(c.amount.cents);
  if(amount>money(m.amountCents)){pending.push(`personal-A-amount-exceeds-payment:${c.id}`);continue;}
  if(workpaper.activities.some(b=>!['salary','pension'].includes(b.activity)&&b.movementIds.includes(m.id))){pending.push(`personal-A-business-double-use:${c.id}`);continue;}
  if(c.kind==='mortgage-interest'){
   const p=c.property,extra=reviewPr2026MortgageExtras(source,c);pending.push(...extra.pending);
   for(const id of extra.usedDocumentIds)extraDocuments.add(id);
   const loan=c.pointsReview?.loanId??c.nonBorrowerReview?.loanId??c.loanEventReview?.loanId;
   if(loan)for(const id of extra.usedDocumentIds){
    if(extraProofLoans.has(id)&&extraProofLoans.get(id)!==loan){
     const event=c.loanEventReview,prior=extraProofLoans.get(id);
     const paired=event&&event.kind!=='paid-off'&&event.settlementProof.documentId===id&&f.claims.some(other=>{
      if(other.kind!=='mortgage-interest')return false;
      const related=other.loanEventReview;
      return related!==undefined&&related.loanId===prior&&related.relatedLoanId===event.loanId&&event.relatedLoanId===prior&&related.eventDate===event.eventDate&&related.kind===(event.kind==='refinanced-from'?'refinanced-into':'refinanced-from')&&related.settlementProof.documentId===id&&related.settlementProof.documentVersion===event.settlementProof.documentVersion;
     });
     if(!paired)pending.push('personal-A-mortgage-extras-evidence-reuse');
    }
    extraProofLoans.set(id,loan);
   }
   if(loan){if(extraLoans.has(loan))pending.push('personal-A-mortgage-loan-extras-reuse');extraLoans.add(loan);}
   const pointAmount=parseExact(extra.points);if((amount*pointAmount.d+pointAmount.n)>money(m.amountCents)*pointAmount.d)pending.push('personal-A-mortgage-interest-points-exceed-payment');
   points=plus(points,pointAmount);
   if(!p.id.trim()||!['principal','second'].includes(p.role)||(!c.ordinaryBorrowerSecurityAndUseReviewed&&!extra.nonBorrowerEligible)||(!c.noPointsOrSpecialLoanReviewed&&!c.pointsReview)){pending.push(`personal-A-mortgage-eligibility:${c.id}`);continue;}
   if(properties.has(p.id)&&properties.get(p.id)!==p.role){pending.push(`personal-A-property-role:${p.id}`);continue;}
   if(p.role==='second'&&(!p.locatedInPr||!Number.isInteger(p.personalUseDays)||!Number.isInteger(p.marketRentalDays)||p.personalUseDays<0||p.marketRentalDays<0||p.personalUseDays+p.marketRentalDays>365||p.personalUseDays<=14||BigInt(p.personalUseDays)*10n<=BigInt(p.marketRentalDays))){pending.push(`personal-A-second-residence:${p.id}`);continue;}
   properties.set(p.id,p.role);housing+=amount;
  }else if(c.kind==='charitable-cash'){
   if(m.kind!=='expense'||!c.recipientId.trim()||!c.haciendaQualifiedAndPrServiceReviewed||!c.cashGiftNoSpecialCreditReviewed){pending.push(`personal-A-charity-eligibility:${c.id}`);continue;}gifts+=amount;
  }else if(c.kind==='student-interest'){
   if(!['self','spouse','dependent'].includes(c.student)||!c.universityExpensesAndRelationshipReviewed||!c.interestOnlyReviewed){pending.push(`personal-A-student-eligibility:${c.id}`);continue;}student+=amount;
  }else pending.push('personal-A-unsupported-claim');
 }
 for(const c of f.claims)if(c.kind==='mortgage-interest'&&c.loanEventReview&&c.loanEventReview.kind!=='paid-off'){const e=c.loanEventReview;const related=f.claims.find(other=>other.kind==='mortgage-interest'&&other.loanEventReview?.loanId===e.relatedLoanId);if(related?.kind==='mortgage-interest'&&related.loanEventReview&&(related.loanEventReview.relatedLoanId!==e.loanId||related.loanEventReview.eventDate!==e.eventDate||related.loanEventReview.kind!==(e.kind==='refinanced-from'?'refinanced-into':'refinanced-from')))pending.push('personal-A-mortgage-related-event-reconciliation');}
 if(f.claims.some(c=>c.kind!=='mortgage-interest'&&extraDocuments.has(c.documentId)))pending.push('personal-A-mortgage-extra-cross-claim-reuse');
 if(f.claims.some(c=>c.kind==='mortgage-interest'&&c.nonBorrowerReview&&f.claims.filter(other=>other.kind==='mortgage-interest'&&other.property.id===c.property.id).length>1))pending.push('personal-A-mortgage-nonborrower-mixed-claims-review');
 if([...properties.values()].filter(r=>r==='principal').length>1||[...properties.values()].filter(r=>r==='second').length>1)pending.push('personal-A-qualified-residence-count');
 if((housing>0n||points.n>0n)&&!ageException&&![2023,2024,2025,2026].every(y=>income.has(y)))pending.push('personal-A-mortgage-income-history');
 if(pending.length)return base;
 const current=income.get(2026)!;
 let mortgage=plus(rational(housing),points),limit:ReturnType<typeof rational>|null=null;
 if((housing>0n||points.n>0n)&&!ageException){
  const highest=[...income.values()].reduce((a,b)=>b.modified>a?b.modified:a,0n);
  limit=minimum(rational(BigInt(PR_2026_PERSONAL_A_RULES.mortgage.capCents)),rational(highest*BigInt(PR_2026_PERSONAL_A_RULES.mortgage.incomeLimitBps),10000n));
  mortgage=minimum(mortgage,limit);
 }
 const giftLimit=rational(current.agi*BigInt(PR_2026_PERSONAL_A_RULES.charity.cashLimitBps),10000n);
 const charity=minimum(rational(gifts),giftLimit);
 const giftExcess=rational(gifts*charity.d-charity.n,charity.d);
 const total=plus(plus(mortgage,charity),rational(student));
 return {...base,currentAgiCents:safe(current.agi),mortgage:exact(mortgage),mortgageLimit:limit?exact(limit):null,charity:exact(charity),charityExcessCents:giftExcess.d===1n?safe(giftExcess.n):null,studentInterestCents:safe(student),additionalDeduction:exact(total),usedMovementIds:[...movements],usedDocumentIds:[...new Set([...f.claims.map(c=>c.documentId),...extraDocuments])]};
}
