import type {prepareIraBankExclusion2026} from './pr-2026-ira-bank-exclusion';
import {projectDirectIraConversions2026} from './pr-2026-ira-conversion-view';
import type {DirectIraConversion2026,DirectIraConversionProof2026} from './pr-2026-ira-conversions';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import type {TaxSnapshot} from '../tax/types';
import {money,safe} from './pr-2026-exact';
export type IraRollover2026={
 birthDate?:string;birthAndDisbursementReviewed?:boolean;institutionNamedDisbursementReviewed?:boolean;
 conversionReview?:DirectIraConversionProof2026;mode?:'indirect'|'direct-qualified'|'direct-taxable-conversion'|'indirect-taxable-conversion';directInstitutionTransferReviewed?:boolean;noCashReceivedByOwnerReviewed?:boolean;
 id:string;taxpayerId:string;withdrawalId:string;withdrawalVersion:number;
 contributionId:string;contributionVersion:number;
 documentId:string;documentVersion:number;certificateLineId:string;
 sameOwnerQualifiedPrAccountsReviewed:boolean;
 completeGrossCashNoWithholdingOrSpecialEventReviewed:boolean;
 noOtherRolloverInPriorYearReviewed:boolean;
};
export const PR_2026_IRA_ROLLOVER_RULES={id:'PR-2026-IRA-rollover.2',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.02(d)(4)(A),(B)',directSection:'1081.02(d)(1)(C)(i), qualified under(d)(4)',maxReinvestmentDays:60,priorYearHistoryReviewRequiredFor:'indirect-only',regulation:'1081.02(d)-4(a)(2),(b),(c)'} as const;
const validIsoDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Full cash indirect or qualified trustee-to-trustee rollover within the same tax year, between distinct PR deductible
 * IRAs of the same owner. Code1081.02(d)(4)(A),(B). This returns a tax-only view;
 * never posts, reverses or edits the financial transfer, cash balance or savings.
 */
function reconcileOrdinaryRollovers2026(source:TaxSnapshot,rows:IraRollover2026[],taxpayerIds:readonly string[]=['a']){
 const pending:string[]=[],ids=new Set<string>(),withdrawals=new Set<string>(),contributions=new Set<string>(),owners=new Set<string>(),lines=new Set<string>(),destinations=new Set<string>();let total=0n;
 if(source.year!==2026)pending.push('IRA-rollover-year');
 if((rows.length||source.ira?.withdrawals.length)&&!source.ira)pending.push('IRA-rollover-source');
 if(source.ira?.problems.length)pending.push('IRA-rollover-source-reconciliation');
 for(const r of rows){
  const mode=r.mode??'indirect',direct=mode==='direct-qualified';
  if(!['indirect','direct-qualified'].includes(mode)){pending.push('IRA-rollover-mode');continue;}
  const out=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],incoming=source.ira?.contributions.filter(c=>c.id===r.contributionId&&!c.reversed)??[];
  if(!r.id.trim()||ids.has(r.id)||withdrawals.has(r.withdrawalId)||contributions.has(r.contributionId)||(!direct&&owners.has(r.taxpayerId))||!taxpayerIds.includes(r.taxpayerId)||!r.sameOwnerQualifiedPrAccountsReviewed||!r.completeGrossCashNoWithholdingOrSpecialEventReviewed||(!direct&&!r.noOtherRolloverInPriorYearReviewed)){pending.push('IRA-rollover-identity-owner-and-history');continue;}
  ids.add(r.id);if(!direct)owners.add(r.taxpayerId);
  if(incoming.length!==1||incoming[0].version!==r.contributionVersion||incoming[0].taxYear!==2026){pending.push('IRA-rollover-current-transfers');continue;}
  const c=incoming[0];
  if(direct?(!c.rolloverOriginAccountId||r.withdrawalId!==''||r.withdrawalVersion!==0):(out.length!==1||out[0].version!==r.withdrawalVersion||!!c.rolloverOriginAccountId)){pending.push(direct?'IRA-direct-rollover-institution-review':'IRA-rollover-current-transfers');continue;}
  const w=direct?{id:c.id,accountId:c.rolloverOriginAccountId!,amountCents:c.amountCents,date:c.date,version:c.version}:out[0],origin=source.ira!.accounts.filter(a=>a.id===w.accountId),destination=source.ira!.accounts.filter(a=>a.id===c.accountId);
  if(origin.length!==1||destination.length!==1||origin[0].type!=='pr_deductible'||destination[0].type!=='pr_deductible'||w.accountId===c.accountId){pending.push('IRA-rollover-account-scope');continue;}
  if(!validIsoDate(w.date)||!w.date.startsWith('2026-')||!validIsoDate(c.date)||!c.date.startsWith('2026-')||c.date<w.date||(Date.parse(c.date+'T00:00:00Z')-Date.parse(w.date+'T00:00:00Z'))/86400000>PR_2026_IRA_ROLLOVER_RULES.maxReinvestmentDays){pending.push('IRA-rollover-60-day-window');continue;}
  if(!direct){const birth=r.birthDate??'';if(r.birthAndDisbursementReviewed!==true||!validIsoDate(birth)||birth>w.date){pending.push('IRA-rollover-birth-and-disbursement-review');continue;}const age=Number(w.date.slice(0,4))-Number(birth.slice(0,4))-(w.date.slice(5)<birth.slice(5)?1:0);if(age<60&&r.institutionNamedDisbursementReviewed!==true){pending.push('IRA-rollover-under60-institution-disbursement');continue;}}
  if(!validIsoDate(origin[0].opened)||!validIsoDate(destination[0].opened)||origin[0].opened>w.date||destination[0].opened>c.date){pending.push('IRA-rollover-account-opening-date');continue;}
  const amount=money(w.amountCents);if(amount===0n||amount!==money(c.amountCents)){pending.push('IRA-rollover-full-cash-reconciliation');continue;}
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),line=JSON.stringify([r.documentId,r.certificateLineId.trim()]);
  if(docs.length!==1||docs[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt)||!r.certificateLineId.trim()||lines.has(line)){pending.push('IRA-rollover-current-institution-evidence');continue;}
  lines.add(line);if(!direct)withdrawals.add(w.id);contributions.add(c.id);destinations.add(c.accountId);total+=amount;
 }
 if(source.ira?.contributions.some(c=>!c.reversed&&c.rolloverOriginAccountId&&!contributions.has(c.id)))pending.push('IRA-direct-rollover-specific-review');
 for(const w of source.ira?.withdrawals??[])if(!withdrawals.has(w.id))pending.push('IRA-withdrawal-treatment-pending');
 const ok=!pending.length;
 return {ruleVersion:PR_2026_IRA_ROLLOVER_RULES.id,pending:[...new Set(pending)],source:ok&&source.ira?{...source,ira:{...source.ira,contributions:source.ira.contributions.filter(c=>!contributions.has(c.id)),withdrawals:source.ira.withdrawals.filter(w=>!withdrawals.has(w.id))}}:source,
  excludedContributionIds:ok?[...contributions]:[],destinationAccountIds:ok?[...destinations]:[],nonTaxableRolloverCents:ok?safe(total):null};
}

/** Shared entry preserves the existing non-taxable rollover path. */
export function reconcileIraRollovers2026(source:TaxSnapshot,rows:IraRollover2026[],taxpayerIds:readonly string[]=['a'],coordination:{bankExclusion?:ReturnType<typeof prepareIraBankExclusion2026>;reservedAdjustmentIds?:readonly string[]}={}){
 const isConversion=(r:IraRollover2026)=>r.mode==='direct-taxable-conversion'||r.mode==='indirect-taxable-conversion';
 const conversions=rows.filter(isConversion),modePending=rows.some(r=>!isConversion(r)&&r.conversionReview)||conversions.some(r=>r.sameOwnerQualifiedPrAccountsReviewed||r.completeGrossCashNoWithholdingOrSpecialEventReviewed||r.mode==='direct-taxable-conversion'&&(r.withdrawalId!==''||r.withdrawalVersion!==0));
 const converted=projectDirectIraConversions2026(source,conversions.map(r=>({...r,...r.conversionReview,conversionKind:r.mode==='indirect-taxable-conversion'?'indirect':'direct'}) as DirectIraConversion2026),taxpayerIds,coordination),regular=reconcileOrdinaryRollovers2026(converted.source,rows.filter(r=>!isConversion(r)),taxpayerIds);
 const pending=[...converted.pending,...regular.pending,...modePending?['IRA-conversion-mode-review']:[]],ok=!pending.length;
 return {...regular,conversionBankExclusionCents:ok?converted.convertedBankExclusionCents:null,conversionWithheldCents:ok?converted.conversionWithheldCents:null,withholdingPayments:ok?converted.withholdingPayments:[],conversionRuleVersion:converted.ruleVersion,nonTaxableRolloverCents:ok?regular.nonTaxableRolloverCents:null,pending:[...new Set(pending)],source:ok?regular.source:source,excludedContributionIds:ok?[...regular.excludedContributionIds,...converted.excludedContributionIds]:[],destinationAccountIds:ok?[...new Set([...regular.destinationAccountIds,...converted.destinationAccountIds])]:[],conversionTaxableCents:ok?converted.conversionTaxableCents:null,conversionBaseCents:ok?converted.convertedBaseCents:null,assignments:ok?converted.assignments:[],incomeOwners:ok?converted.incomeOwners:[]};
}
