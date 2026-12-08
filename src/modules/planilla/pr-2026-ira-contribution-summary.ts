import {reconcileIraDistributions2026} from './pr-2026-ira-distribution-projection';
import {validateReviewedCase2026,type ReviewedCase2026} from './pr-2026-reviewed-case';
import type {TaxSnapshot} from '../tax/types';
import {money,safe} from './pr-2026-exact';
/** Contribution candidates, not a deduction. Reuses the return's source-backed
 * distribution review; a cash reinvestment is never identified by amount/date
 * heuristics. Missing or changed evidence cannot become a new deduction. */
export function reviewIraContributionSummary2026(source:TaxSnapshot,review?:ReviewedCase2026){
 const pending:string[]=[];
 const unavailable=(reason:string[])=>({pending:reason,contributions:[] as {id:string;accountId:string;amountCents:number}[],totalCents:null as number|null,individualEstimateReady:false});
 try{
  if(source.year!==2026||!source.ira||source.ira.problems.length)return unavailable(['IRA-contribution-summary-current-source']);
  if(source.iraHomeHistory&&(source.iraHomeHistory.problems.length||source.iraHomeHistory.obligations.length))return unavailable(['IRA-contribution-summary-home-history']);
  if(review)validateReviewedCase2026(review,2026);
  const facts=review?.enabled===false?undefined:review;
  const owners=facts?.married?.filers??(facts?.working.deductions.exemptions.status==='joint'?['a','b']:['a']);
  const projection=reconcileIraDistributions2026(source,facts??{},owners);
  if(projection.pending.length||!projection.rollovers)return unavailable(projection.pending);
  const accounts=source.ira.accounts.map(a=>a.id),seen=new Set<string>();
  if(new Set(accounts).size!==accounts.length)return unavailable(['IRA-contribution-summary-account']);
  let total=0n;
  const contributions: {id:string;accountId:string;amountCents:number}[]=[];
  for(const c of projection.rollovers.source.ira!.contributions){
   if(c.reversed)continue;
   if(seen.has(c.id)||!accounts.includes(c.accountId)||c.taxYear!==2026||c.rolloverOriginAccountId){pending.push('IRA-contribution-summary-reconciliation');continue;}
   seen.add(c.id);const amount=money(c.amountCents);total+=amount;contributions.push({id:c.id,accountId:c.accountId,amountCents:safe(amount)});
  }
  return pending.length?unavailable(pending):{pending,contributions,totalCents:safe(total),individualEstimateReady:owners.length===1};
 }catch{return unavailable(['IRA-contribution-summary-evidence']);}
}
