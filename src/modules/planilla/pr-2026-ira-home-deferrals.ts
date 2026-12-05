import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_IRA_HOME_RULES={id:'PR-2026-IRA-first-home.1',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.02(d)(6)',regulation:{url:'https://hacienda.pr.gov/sites/default/files/8299.pdf',article:'1081.02(d)-6',scope:'PR-first-principal-residence-purchase'},maximumDaysToUse:15,treatment:'deferred-until-residence-disposition'} as const;
export type IraHomeDeferral2026={id:string;taxpayerId:string;propertyRef:string;withdrawalId:string;withdrawalVersion:number;
 documentId:string;documentVersion:number;certificateLineId:string;deedDocumentId:string;deedDocumentVersion:number;purchaseOptionDocumentId:string;purchaseOptionDocumentVersion:number;
 paidDate:string;certifiedGross:ConfirmedMoney;certifiedExemptBasis:ConfirmedMoney;certifiedWithheld:ConfirmedMoney;certifiedHomeUse:ConfirmedMoney;certifiedDeedIraTotal:ConfirmedMoney;
 ownQualifiedPrDeductibleAccountReviewed:boolean;noPriorOwnedPrincipalResidenceReviewed:boolean;
 certifiedToTrusteeBeforeDistributionReviewed:boolean;principalResidencePurchaseReviewed:boolean;residenceLocatedInPrReviewed:boolean;optionContractSubmittedToTrusteeReviewed:boolean;
 deedPricePortionAndIraAccountReferenceReviewed:boolean;fullProceedsUsedAndNoOtherIncomeRecordedReviewed:boolean;
 zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed:boolean;noDispositionThroughTaxYearEndReviewed:boolean;
};
export type IraHomeObligation={originYear:number;id:string;taxpayerId:string;propertyRef:string;withdrawalId:string;withdrawalVersion:number;amountCents:number;documentIds:string[];documentRefs:{id:string;version:number}[];status:'review-required';reason:'prior-year-review'|'changed-or-removed-review'};
export type IraHomeHistory={obligations:IraHomeObligation[];problems:string[]};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Current-year deferral only, never a permanent exemption or a new financial
 * movement. Prior-year obligations are carried separately by ClosureStore.
 */
export function reconcileIraHomeDeferrals2026(source:TaxSnapshot,rows:IraHomeDeferral2026[],owners:readonly string[]=['a']){
 const pending:string[]=[],ids=new Set<string>(),used=new Set<string>(),lines=new Set<string>(),properties=new Map<string,string>(),deedTotals=new Map<string,{total:bigint;used:bigint;propertyRef:string}>();let total=0n;
 if(source.year!==2026||rows.length&&!source.ira)pending.push('IRA-home-deferral-source');
 const obligations:IraHomeObligation[]=[];
 for(const r of rows){
  if(!r.id.trim()||ids.has(r.id)||used.has(r.withdrawalId)||!owners.includes(r.taxpayerId)||!r.propertyRef.trim()||!r.ownQualifiedPrDeductibleAccountReviewed||!r.noPriorOwnedPrincipalResidenceReviewed||!r.certifiedToTrusteeBeforeDistributionReviewed||!r.principalResidencePurchaseReviewed||!r.residenceLocatedInPrReviewed||!r.optionContractSubmittedToTrusteeReviewed||!r.deedPricePortionAndIraAccountReferenceReviewed||!r.fullProceedsUsedAndNoOtherIncomeRecordedReviewed||!r.zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed||!r.noDispositionThroughTaxYearEndReviewed||!r.certifiedGross.verified||!r.certifiedExemptBasis.verified||!r.certifiedWithheld.verified||!r.certifiedHomeUse.verified||!r.certifiedDeedIraTotal.verified){pending.push('IRA-home-deferral-scope');continue;}
  ids.add(r.id);
  const matches=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],w=matches[0];
  if(matches.length!==1||w.version!==r.withdrawalVersion){pending.push('IRA-home-deferral-current-transfer');continue;}
  const accounts=source.ira!.accounts.filter(a=>a.id===w.accountId),a=accounts[0];
  if(accounts.length!==1||a.type!=='pr_deductible'||!date(a.opened)||a.opened>w.date){pending.push('IRA-home-deferral-account');continue;}
  if(!date(w.date)||!w.date.startsWith('2026-')||!date(r.paidDate)||r.paidDate<w.date||(Date.parse(r.paidDate+'T00:00:00Z')-Date.parse(w.date+'T00:00:00Z'))/86400000>15){pending.push('IRA-home-deferral-fifteen-days');continue;}
  const gross=money(r.certifiedGross.cents);
  if(gross===0n||gross!==money(w.amountCents)||money(r.certifiedWithheld.cents)!==0n||money(r.certifiedExemptBasis.cents)!==0n||money(r.certifiedHomeUse.cents)!==gross){pending.push('IRA-home-deferral-complete-proceeds');continue;}
  const proof=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),deed=source.documents.filter(d=>d.id===r.deedDocumentId&&!d.deletedAt),option=source.documents.filter(d=>d.id===r.purchaseOptionDocumentId&&!d.deletedAt),line=JSON.stringify([r.documentId,r.certificateLineId.trim()]);
  if(proof.length!==1||deed.length!==1||option.length!==1||!['received','corrected'].includes(option[0].status)||option[0].version!==r.purchaseOptionDocumentVersion||!['received','corrected'].includes(proof[0].status)||!['received','corrected'].includes(deed[0].status)||proof[0].version!==r.documentVersion||deed[0].version!==r.deedDocumentVersion||!r.certificateLineId.trim()||lines.has(line)||source.documents.some(d=>[r.documentId,r.deedDocumentId,r.purchaseOptionDocumentId].includes(d.supersedesId??'')&&!d.deletedAt)||proof[0].movementId!==null){pending.push('IRA-home-deferral-current-evidence');continue;}
  if(source.statements.some(s=>s.year===2026&&s.documentId===r.documentId&&['received','corrected'].includes(s.status)&&source.links.some(l=>l.statementId===s.id&&source.movements.some(m=>m.id===l.movementId&&m.kind==='income'&&!m.deletedAt)))){pending.push('IRA-home-deferral-income-already-linked');continue;}
  if(properties.has(r.taxpayerId)&&properties.get(r.taxpayerId)!==r.propertyRef.trim()){pending.push('IRA-home-deferral-single-first-residence');continue;}
  const deedKey=/^[a-f0-9]{64}$/i.test(deed[0].sha256)?deed[0].sha256.toLowerCase():deed[0].id,deedTotal=money(r.certifiedDeedIraTotal.cents),previous=deedTotals.get(deedKey);
  if(deedTotal===0n||previous&&(previous.total!==deedTotal||previous.propertyRef!==r.propertyRef.trim())){pending.push('IRA-home-deferral-deed-total');continue;}
  deedTotals.set(deedKey,{total:deedTotal,used:(previous?.used??0n)+gross,propertyRef:r.propertyRef.trim()});
  properties.set(r.taxpayerId,r.propertyRef.trim());used.add(w.id);lines.add(line);total+=gross;
  obligations.push({originYear:2026,id:r.id,taxpayerId:r.taxpayerId,propertyRef:r.propertyRef.trim(),withdrawalId:w.id,withdrawalVersion:w.version,amountCents:safe(gross),documentRefs:[{id:r.documentId,version:r.documentVersion},{id:r.deedDocumentId,version:r.deedDocumentVersion},{id:r.purchaseOptionDocumentId,version:r.purchaseOptionDocumentVersion}],documentIds:[...new Set([r.documentId,r.deedDocumentId,r.purchaseOptionDocumentId])],status:'review-required',reason:'prior-year-review'});
 }
 for(const deed of deedTotals.values())if(deed.total!==deed.used)pending.push('IRA-home-deferral-deed-total');
 const ok=!pending.length;
 return {ruleVersion:PR_2026_IRA_HOME_RULES.id,pending:[...new Set(pending)],deferredIncomeCents:ok?safe(total):null,obligations:ok?obligations:[],
 source:ok&&rows.length&&source.ira?{...source,ira:{...source.ira,withdrawals:source.ira.withdrawals.filter(w=>!used.has(w.id))}}:source};
}
