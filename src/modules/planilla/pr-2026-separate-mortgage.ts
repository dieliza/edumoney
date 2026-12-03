import {paymentReferences2026} from './pr-2026-payment-evidence';
import type {TaxSnapshot} from '../tax/types';
import {preparePr2026PersonalA,type PersonalScheduleAFacts} from './pr-2026-personal-schedule-a';
import type {preparePr2026AnnexWorkpaper} from './pr-2026-annex-workpaper';
import {candidateStatus} from './pr-2026-exact';
import type {ExactCents} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';

export const PR_2026_SEPARATE_MORTGAGE_RULES={id:'PR-2026-separate-mortgage.3',code:PR_2026_CANDIDATE.code,
 sections:['1033.15(a)(1)(A),(C),(D),(E)','1061.01(b)(2)(B)'],
 instructionContrast:'https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_1_abr_26.pdf',pages2025:[24,25],status:'pending-owner-approval'} as const;
export type SeparateMortgageFacts={year:number;completeHouseholdResidencesAndClaimantsReviewed:boolean;
 people:{filerId:string;birthDate:string;eligibilityAndIncomeHistoryReviewed:boolean;ordinaryBorrowerForSelectedLoansReviewed:boolean;incomeYears:PersonalScheduleAFacts['incomeYears'];propertyIds:string[]}[];
 consent:null|{beneficiaryFilerId:string;documentId:string;documentVersion:number;bothSignaturesAndTaxYearReviewed:boolean};
};
/** PR separate returns: one household principal/second residence, each claimed once.
 * Two residences by one spouse require current written consent. Limits and the age exception
 * are recalculated for the individual claimant, not copied from a joint-return allowance.
 */
export function preparePr2026SeparateMortgage(source:TaxSnapshot,annexes:ReturnType<typeof preparePr2026AnnexWorkpaper>,a:PersonalScheduleAFacts|undefined,filers:[string,string],agiByFiler:Map<string,ExactCents>,f:SeparateMortgageFacts|undefined){
 const pending:string[]=[],claims=a?.claims.filter(c=>c.kind==='mortgage-interest')??[];
 const base={...candidateStatus,ruleVersion:PR_2026_SEPARATE_MORTGAGE_RULES.id,pending,byFiler:[] as {filerId:string;deduction:ExactCents;limit:ExactCents|null;propertyIds:string[]}[],usedDocumentIds:[] as string[]};
 if(!f){if(claims.length)pending.push('married-separate-residence-selection-consent-review');return base;}
 const certificateIds=new Set<string>();
 const ids=new Set(filers),people=new Set<string>(),owners=new Map<string,string>(),properties=new Map<string,typeof claims[number]['property']>(),claimIds=new Set<string>(),movements=new Set<string>();
 if(source.year!==2026||f.year!==2026||ids.size!==2||f.people.length!==2||!f.completeHouseholdResidencesAndClaimantsReviewed)pending.push('separate-mortgage-scope');
 for(const c of claims){
  if(certificateIds.has(c.documentId))pending.push('separate-mortgage-combined-certificate-review');certificateIds.add(c.documentId);
  if(claimIds.has(c.id)||paymentReferences2026(c).some(r=>movements.has(r.movementId)))pending.push('separate-mortgage-duplicate-payment');claimIds.add(c.id);for(const ref of paymentReferences2026(c))movements.add(ref.movementId);
  if(source.movements.filter(m=>m.id===c.movementId&&!m.deletedAt).length!==1||source.documents.filter(d=>d.id===c.documentId&&!d.deletedAt).length!==1)pending.push('separate-mortgage-ambiguous-current-evidence');
  const p=c.property,old=properties.get(p.id);
  if(old&&(old.role!==p.role||old.locatedInPr!==p.locatedInPr||old.personalUseDays!==p.personalUseDays||old.marketRentalDays!==p.marketRentalDays))pending.push('separate-mortgage-property-reconciliation');properties.set(p.id,p);
 }
 if([...properties.values()].filter(p=>p.role==='principal').length>1||[...properties.values()].filter(p=>p.role==='second').length>1||properties.size>2)pending.push('separate-mortgage-household-residences');
 for(const p of f.people){
  if(!ids.has(p.filerId)||people.has(p.filerId)||!p.eligibilityAndIncomeHistoryReviewed)pending.push('separate-mortgage-person-review');people.add(p.filerId);
  const current=p.incomeYears.filter(y=>y.year===2026),allocated=agiByFiler.get(p.filerId);
  if(current.length!==1||!current[0].agi.verified||!allocated||allocated.denominator!=='1'||String(current[0].agi.cents)!==allocated.numerator)pending.push('separate-mortgage-AGI-reconciliation');
  if(p.propertyIds.length&&p.ordinaryBorrowerForSelectedLoansReviewed!==true&&!claims.filter(c=>p.propertyIds.includes(c.property.id)).every(c=>c.nonBorrowerReview?.claimantId===p.filerId))pending.push('separate-mortgage-claimant-borrower-review');
  if(new Set(p.propertyIds).size!==p.propertyIds.length)pending.push('separate-mortgage-duplicate-selection');
  for(const id of p.propertyIds){if(!properties.has(id)||owners.has(id))pending.push('separate-mortgage-property-owner');owners.set(id,p.filerId);}
  if(p.propertyIds.length>1&&(!f.consent||f.consent.beneficiaryFilerId!==p.filerId))pending.push('separate-mortgage-written-consent-required');
 }
 if(filers.some(id=>!people.has(id))||[...properties.keys()].some(id=>!owners.has(id)))pending.push('separate-mortgage-incomplete-selection');
 if(f.consent){
  const c=f.consent,docs=source.documents.filter(d=>d.id===c.documentId&&!d.deletedAt),beneficiary=f.people.find(p=>p.filerId===c.beneficiaryFilerId);
  if(!ids.has(c.beneficiaryFilerId)||!c.bothSignaturesAndTaxYearReviewed||docs.length!==1||docs[0].version!==c.documentVersion||source.documents.some(d=>d.supersedesId===c.documentId&&!d.deletedAt)||claims.some(row=>row.documentId===c.documentId)||properties.size!==2||beneficiary?.propertyIds.length!==2)pending.push('separate-mortgage-current-consent');
 }
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 const byFiler:typeof base.byFiler=[],documents=new Set<string>();
 for(const p of f.people){
  const selected=claims.filter(c=>owners.get(c.property.id)===p.filerId);
  if(selected.some(c=>c.nonBorrowerReview&&c.nonBorrowerReview.claimantId!==p.filerId))pending.push('separate-mortgage-nonborrower-owner');
  const result=preparePr2026PersonalA(source,annexes,{year:2026,filingStatus:'individual',completeSupportedClaimsReviewed:true,filerBirthDates:[p.birthDate],incomeYears:p.incomeYears,claims:selected});
  pending.push(...result.pending);
  if(result.mortgage){byFiler.push({filerId:p.filerId,deduction:result.mortgage,limit:result.mortgageLimit,propertyIds:[...p.propertyIds]});for(const id of result.usedDocumentIds)documents.add(id);}
 }
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 if(f.consent)documents.add(f.consent.documentId);
 return {...base,byFiler,usedDocumentIds:[...documents]};
}
