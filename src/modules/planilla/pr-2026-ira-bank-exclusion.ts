import type {OrdinaryIraWithdrawal2026} from './pr-2026-ira-ordinary-withdrawals';
import {money,safe} from './pr-2026-exact';
export const PR_2026_IRA_BANK_EXCLUSION={id:'PR-2026-IRA-bank-interest-exclusion.1',year:2026,section:'1031.02(a)(3)(K);1023.04;1053.04(b)',individualMaximumCents:10000} as const;
/** Annual limit is statutory, not a user setting. A nontrivial allocation across
 * multiple IRA payments requires a reviewed assignment; the engine does not invent
 * an ordering that could change a particular early-distribution penalty.
 */
export type IraBankInterestRow2026=Pick<OrdinaryIraWithdrawal2026,'id'|'taxpayerId'|'interestTreatment'|'interestCreditReview'>;
export function iraInterestTreatment2026(r:IraBankInterestRow2026){return r.interestTreatment??(r.interestCreditReview?.sourceKind==='eligible-bank-interest-ordinary-election'?'eligible-reviewed':'pending');}
export function prepareIraBankExclusion2026(rows:readonly IraBankInterestRow2026[]){
 const pending:string[]=[],allocations=new Map<string,bigint>(),groups=new Map<string,IraBankInterestRow2026[]>();
 for(const r of rows)if(iraInterestTreatment2026(r)==='eligible-reviewed'){const group=groups.get(r.taxpayerId)??[];group.push(r);groups.set(r.taxpayerId,group);}
 let total=0n;
 for(const group of groups.values()){
  const first=group[0].interestCreditReview;
  if(!first?.certifiedAnnualExclusionAppliedElsewhere.verified){pending.push('IRA-ordinary-withdrawal-interest-allocation');continue;}
  const outside=money(first.certifiedAnnualExclusionAppliedElsewhere.cents),maximum=BigInt(PR_2026_IRA_BANK_EXCLUSION.individualMaximumCents);
  if(outside>maximum){pending.push('IRA-ordinary-withdrawal-interest-allocation');continue;}
  let eligible=0n,atSource=0n;const available=maximum-outside;
  for(const r of group){const c=r.interestCreditReview;if(!c?.certifiedAnnualExclusionAppliedElsewhere.verified||money(c.certifiedAnnualExclusionAppliedElsewhere.cents)!==outside||!c.certifiedEligibleTaxableInterest.verified||c.certifiedAnnualExclusionAtSource&&!c.certifiedAnnualExclusionAtSource.verified){pending.push('IRA-ordinary-withdrawal-interest-allocation');continue;}eligible+=money(c.certifiedEligibleTaxableInterest.cents);atSource+=money(c.certifiedAnnualExclusionAtSource?.cents??0);}
  if(atSource>available)pending.push('IRA-ordinary-withdrawal-interest-allocation');
  const required=eligible<available?eligible:available;let allocated=0n;
  for(const r of group){const c=r.interestCreditReview;if(!c?.certifiedEligibleTaxableInterest.verified)continue;const amount=money(c.certifiedEligibleTaxableInterest.cents),automatic=required===0n?0n:group.length===1?required:eligible<=available?amount:null;
   const chosen=automatic??(c.annualExclusionAllocation?.verified?money(c.annualExclusionAllocation.cents):null);
   if(chosen===null||chosen>amount||c.annualExclusionAllocation?.verified&&automatic!==null&&money(c.annualExclusionAllocation.cents)!==automatic){pending.push('IRA-ordinary-withdrawal-interest-allocation');continue;}
   allocations.set(r.id,chosen);allocated+=chosen;
  }
  if(allocated!==required)pending.push('IRA-ordinary-withdrawal-interest-allocation');total+=allocated;
 }
 return {ruleVersion:PR_2026_IRA_BANK_EXCLUSION.id,pending:[...new Set(pending)],allocations,totalCents:pending.length?null:safe(total)};
}
