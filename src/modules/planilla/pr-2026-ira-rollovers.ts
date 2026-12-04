import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import type {TaxSnapshot} from '../tax/types';
import {money,safe} from './pr-2026-exact';
export type IraRollover2026={
 id:string;taxpayerId:string;withdrawalId:string;withdrawalVersion:number;
 contributionId:string;contributionVersion:number;
 documentId:string;documentVersion:number;certificateLineId:string;
 sameOwnerQualifiedPrAccountsReviewed:boolean;
 completeGrossCashNoWithholdingOrSpecialEventReviewed:boolean;
 noOtherRolloverInPriorYearReviewed:boolean;
};
export const PR_2026_IRA_ROLLOVER_RULES={id:'PR-2026-IRA-rollover.1',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.02(d)(4)(A),(B)',maxReinvestmentDays:60,priorYearHistoryReviewRequired:true} as const;
const validIsoDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Full cash indirect rollover within the same tax year, between distinct PR deductible
 * IRAs of the same owner. Code1081.02(d)(4)(A),(B). This returns a tax-only view;
 * never posts, reverses or edits the financial transfer, cash balance or savings.
 */
export function reconcileIraRollovers2026(source:TaxSnapshot,rows:IraRollover2026[],taxpayerIds:readonly string[]=['a']){
 const pending:string[]=[],ids=new Set<string>(),withdrawals=new Set<string>(),contributions=new Set<string>(),owners=new Set<string>(),lines=new Set<string>(),destinations=new Set<string>();let total=0n;
 if(source.year!==2026)pending.push('IRA-rollover-year');
 if((rows.length||source.ira?.withdrawals.length)&&!source.ira)pending.push('IRA-rollover-source');
 if(source.ira?.problems.length)pending.push('IRA-rollover-source-reconciliation');
 if(source.ira?.contributions.some(c=>!c.reversed&&c.rolloverOriginAccountId))pending.push('IRA-direct-rollover-specific-review');
 for(const r of rows){
  const out=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],incoming=source.ira?.contributions.filter(c=>c.id===r.contributionId&&!c.reversed)??[];
  if(!r.id.trim()||ids.has(r.id)||withdrawals.has(r.withdrawalId)||contributions.has(r.contributionId)||owners.has(r.taxpayerId)||!taxpayerIds.includes(r.taxpayerId)||!r.sameOwnerQualifiedPrAccountsReviewed||!r.completeGrossCashNoWithholdingOrSpecialEventReviewed||!r.noOtherRolloverInPriorYearReviewed){pending.push('IRA-rollover-identity-owner-and-history');continue;}
  ids.add(r.id);owners.add(r.taxpayerId);
  if(out.length!==1||incoming.length!==1||out[0].version!==r.withdrawalVersion||incoming[0].version!==r.contributionVersion||incoming[0].taxYear!==2026||incoming[0].rolloverOriginAccountId){pending.push('IRA-rollover-current-transfers');continue;}
  const w=out[0],c=incoming[0],origin=source.ira!.accounts.filter(a=>a.id===w.accountId),destination=source.ira!.accounts.filter(a=>a.id===c.accountId);
  if(origin.length!==1||destination.length!==1||origin[0].type!=='pr_deductible'||destination[0].type!=='pr_deductible'||w.accountId===c.accountId){pending.push('IRA-rollover-account-scope');continue;}
  if(!validIsoDate(w.date)||!w.date.startsWith('2026-')||!validIsoDate(c.date)||!c.date.startsWith('2026-')||c.date<w.date||(Date.parse(c.date+'T00:00:00Z')-Date.parse(w.date+'T00:00:00Z'))/86400000>PR_2026_IRA_ROLLOVER_RULES.maxReinvestmentDays){pending.push('IRA-rollover-60-day-window');continue;}
  if(!validIsoDate(origin[0].opened)||!validIsoDate(destination[0].opened)||origin[0].opened>w.date||destination[0].opened>c.date){pending.push('IRA-rollover-account-opening-date');continue;}
  const amount=money(w.amountCents);if(amount===0n||amount!==money(c.amountCents)){pending.push('IRA-rollover-full-cash-reconciliation');continue;}
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),line=JSON.stringify([r.documentId,r.certificateLineId.trim()]);
  if(docs.length!==1||docs[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt)||!r.certificateLineId.trim()||lines.has(line)){pending.push('IRA-rollover-current-institution-evidence');continue;}
  lines.add(line);withdrawals.add(w.id);contributions.add(c.id);destinations.add(c.accountId);total+=amount;
 }
 for(const w of source.ira?.withdrawals??[])if(!withdrawals.has(w.id))pending.push('IRA-withdrawal-treatment-pending');
 const ok=!pending.length;
 return {ruleVersion:PR_2026_IRA_ROLLOVER_RULES.id,pending:[...new Set(pending)],source:ok&&source.ira?{...source,ira:{...source.ira,contributions:source.ira.contributions.filter(c=>!contributions.has(c.id)),withdrawals:source.ira.withdrawals.filter(w=>!withdrawals.has(w.id))}}:source,
  excludedContributionIds:ok?[...contributions]:[],destinationAccountIds:ok?[...destinations]:[],nonTaxableRolloverCents:ok?safe(total):null};
}
