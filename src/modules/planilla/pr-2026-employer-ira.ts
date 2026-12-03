import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,money,safe} from './pr-2026-exact';

/** PR return coordination only. No federal return or federal tax computation. */
export const PR_2026_EMPLOYER_IRA_RULES={id:'PR-2026-employer-IRA.1',code:PR_2026_CANDIDATE.code,
 source:'https://hacienda.pr.gov/node/5791',sections:['1081.01(d)(7)(A)(i)–(iv)','1081.01(d)(7)(C)(i)–(ii)','1033.15(a)(7)(H)'],
 prOnlyDeferralCents:1_500_000,dualQualifiedCoordinationCents:2_250_000,nonFederalCatchUpCents:150_000,catchUpAge:50,
 status:'pending-owner-approval'} as const;
export type EmployerIraReview={year:number;completeAllPlansAndPayrollReviewed:boolean;
 people:{taxpayerId:string;ordinaryNonFederalScopeReviewed:boolean;plans:{
  id:string;kind:'pr-only'|'dual-qualified'|'federal-employer'|'other';documentId:string;documentVersion:number;certificateLineId:string;
  taxYearQualificationAndOwnerReviewed:boolean;employerAndAfterTaxExcludedReviewed:boolean;
  baseDeferrals:ConfirmedMoney;catchUp:ConfirmedMoney;certifiedEmployeeDeferrals:ConfirmedMoney;
 }[]}[]};
/** Aggregates every plan for a person; never takes another spouse's unused plan limit.
 * Payroll exclusions already in AGI are not deducted a second time. Excess deferrals must
 * be reconciled outside this route; the module does not silently change income or a ledger.
 */
export function preparePr2026EmployerIra(source:TaxSnapshot|undefined,people:{id:string;age:number}[],f:EmployerIraReview){
 const pending:string[]=[],owners=new Set<string>(),plans=new Set<string>(),lines=new Set<string>();
 const base={...candidateStatus,ruleVersion:PR_2026_EMPLOYER_IRA_RULES.id,pending,byTaxpayer:[] as {taxpayerId:string;baseDeferralsCents:number;catchUpCents:number;remainingIraCapCents:number}[],usedDocumentIds:[] as string[]};
 if(!source||source.year!==2026||f.year!==2026||!f.completeAllPlansAndPayrollReviewed||f.people.length!==people.length)pending.push('IRA-employer-scope-completeness');
 const rows:typeof base.byTaxpayer=[],documents=new Set<string>();
 for(const p of f.people){
  const owner=people.find(o=>o.id===p.taxpayerId);
  if(!p.taxpayerId.trim()||owners.has(p.taxpayerId)||!owner||!p.ordinaryNonFederalScopeReviewed){pending.push('IRA-employer-owner-scope');continue;}owners.add(p.taxpayerId);
  if(!Number.isInteger(owner.age)||owner.age<0||owner.age>125){pending.push('IRA-employer-age-review');continue;}
  const kinds=new Set<string>();let ordinary=0n,additional=0n;
  for(const plan of p.plans){
   const line=JSON.stringify([plan.documentId,plan.certificateLineId]);
   if(!plan.id.trim()||plans.has(plan.id)||!plan.certificateLineId.trim()||lines.has(line)||!['pr-only','dual-qualified'].includes(plan.kind)||!plan.taxYearQualificationAndOwnerReviewed||!plan.employerAndAfterTaxExcludedReviewed){pending.push('IRA-employer-plan-qualification');continue;}plans.add(plan.id);lines.add(line);kinds.add(plan.kind);
   const evidence=source?.documents.filter(d=>d.id===plan.documentId&&!d.deletedAt)??[];
   if(evidence.length!==1||evidence[0].version!==plan.documentVersion||source?.documents.some(d=>d.supersedesId===plan.documentId&&!d.deletedAt)||![plan.baseDeferrals,plan.catchUp,plan.certifiedEmployeeDeferrals].every(v=>v.verified)){pending.push('IRA-employer-current-certificate');continue;}
   const amount=money(plan.baseDeferrals.cents),extra=money(plan.catchUp.cents);
   if(amount+extra!==money(plan.certifiedEmployeeDeferrals.cents)){pending.push('IRA-employer-certificate-reconciliation');continue;}
   ordinary+=amount;additional+=extra;documents.add(plan.documentId);
  }
  if(kinds.size>1)pending.push('IRA-employer-mixed-plan-regime-review');
  const dual=kinds.has('dual-qualified'),cap=BigInt(dual?PR_2026_EMPLOYER_IRA_RULES.dualQualifiedCoordinationCents:PR_2026_EMPLOYER_IRA_RULES.prOnlyDeferralCents);
  if(ordinary>cap)pending.push('IRA-employer-excess-deferral-income-review');
  const additionalCap=owner.age>=PR_2026_EMPLOYER_IRA_RULES.catchUpAge?BigInt(PR_2026_EMPLOYER_IRA_RULES.nonFederalCatchUpCents):0n;
  if(additional>additionalCap)pending.push('IRA-employer-catch-up-review');
  const headroom=dual?(cap>ordinary?cap-ordinary:0n):BigInt(PR_2026_CANDIDATE.ira.baseLimitCents);
  rows.push({taxpayerId:p.taxpayerId,baseDeferralsCents:safe(ordinary),catchUpCents:safe(additional),remainingIraCapCents:safe(headroom<BigInt(PR_2026_CANDIDATE.ira.baseLimitCents)?headroom:BigInt(PR_2026_CANDIDATE.ira.baseLimitCents))});
 }
 if(people.some(p=>!owners.has(p.id)))pending.push('IRA-employer-missing-owner');
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 return {...base,byTaxpayer:rows,usedDocumentIds:[...documents]};
}
