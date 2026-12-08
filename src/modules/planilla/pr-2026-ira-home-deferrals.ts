import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_IRA_HOME_RULES={id:'PR-2026-IRA-first-home.2',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.02(d)(6)',regulation:{url:'https://hacienda.pr.gov/sites/default/files/8299.pdf',article:'1081.02(d)-6',scope:'PR-first-principal-residence-purchase-or-construction'},maximumDaysToUse:15,treatment:'deferred-until-residence-disposition'} as const;
export type IraHomeDeferral2026={id:string;taxpayerId:string;propertyRef:string;withdrawalId:string;withdrawalVersion:number;
 purpose?:'purchase'|'construction';
 constructionContractDocumentId?:string;constructionContractDocumentVersion?:number;constructionPaymentDocumentId?:string;constructionPaymentDocumentVersion?:number;
 constructionContractCostsStagesSubmittedReviewed?:boolean;principalResidenceConstructionReviewed?:boolean;
 certifiedTaxable?:ConfirmedMoney;distributionBasisAllocationReviewed?:boolean;noConversionInheritanceOrOtherSpecialEventReviewed?:boolean;
 documentId:string;documentVersion:number;certificateLineId:string;deedDocumentId:string;deedDocumentVersion:number;purchaseOptionDocumentId:string;purchaseOptionDocumentVersion:number;
 paidDate:string;certifiedGross:ConfirmedMoney;certifiedExemptBasis:ConfirmedMoney;certifiedWithheld:ConfirmedMoney;certifiedHomeUse:ConfirmedMoney;certifiedDeedIraTotal:ConfirmedMoney;
 ownQualifiedPrDeductibleAccountReviewed:boolean;noPriorOwnedPrincipalResidenceReviewed:boolean;
 certifiedToTrusteeBeforeDistributionReviewed:boolean;principalResidencePurchaseReviewed:boolean;residenceLocatedInPrReviewed:boolean;optionContractSubmittedToTrusteeReviewed:boolean;
 deedPricePortionAndIraAccountReferenceReviewed:boolean;fullProceedsUsedAndNoOtherIncomeRecordedReviewed:boolean;
 zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed:boolean;noDispositionThroughTaxYearEndReviewed:boolean;
};
export type IraHomeObligation={originYear:number;id:string;taxpayerId:string;propertyRef:string;withdrawalId:string;withdrawalVersion:number;amountCents:number;grossCents?:number;exemptBasisCents?:number;purpose?:'purchase'|'construction';documentIds:string[];documentRefs:{id:string;version:number}[];status:'review-required';reason:'prior-year-review'|'changed-or-removed-review'};
export type IraHomeHistory={obligations:IraHomeObligation[];problems:string[]};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Tax-only current-year deferral. Exempt basis never becomes a future tax liability.
 * Full cash use, contract/deed totals and the 15-day period are reconciled separately.
 */
export function reconcileIraHomeDeferrals2026(source:TaxSnapshot,rows:IraHomeDeferral2026[],owners:readonly string[]=['a']){
 const pending:string[]=[],ids=new Set<string>(),used=new Set<string>(),lines=new Set<string>(),properties=new Map<string,string>();
 const documentTotals=new Map<string,{total:bigint;used:bigint;propertyRef:string}>();
 const obligations:IraHomeObligation[]=[];let deferred=0n,exempt=0n,grossTotal=0n;
 const proof=(id:string|undefined,version:number|undefined)=>{const docs=source.documents.filter(d=>d.id===id&&!d.deletedAt);return docs.length===1&&docs[0].version===version&&['received','corrected'].includes(docs[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt)?docs[0]:null;};
 if(source.year!==2026||rows.length&&!source.ira)pending.push('IRA-home-deferral-source');
 for(const r of rows){
  const purpose=r.purpose??'purchase';
  if(!['purchase','construction'].includes(purpose)){pending.push('IRA-home-deferral-purpose');continue;}
  const construction=purpose==='construction';
  if(!r.id.trim()||ids.has(r.id)||used.has(r.withdrawalId)||!owners.includes(r.taxpayerId)||!r.propertyRef.trim()||!r.ownQualifiedPrDeductibleAccountReviewed||!r.noPriorOwnedPrincipalResidenceReviewed||!r.certifiedToTrusteeBeforeDistributionReviewed||!r.residenceLocatedInPrReviewed||!r.fullProceedsUsedAndNoOtherIncomeRecordedReviewed||!r.noDispositionThroughTaxYearEndReviewed||!r.certifiedGross.verified||!r.certifiedExemptBasis.verified||!r.certifiedWithheld.verified||!r.certifiedHomeUse.verified||!r.certifiedDeedIraTotal.verified){pending.push('IRA-home-deferral-scope');continue;}
  if(construction?(!r.principalResidenceConstructionReviewed||!r.constructionContractCostsStagesSubmittedReviewed):(!r.principalResidencePurchaseReviewed||!r.optionContractSubmittedToTrusteeReviewed||!r.deedPricePortionAndIraAccountReferenceReviewed)){pending.push('IRA-home-deferral-purpose-evidence');continue;}
  ids.add(r.id);
  const matches=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],w=matches[0];
  if(matches.length!==1||w.version!==r.withdrawalVersion){pending.push('IRA-home-deferral-current-transfer');continue;}
  const accounts=source.ira!.accounts.filter(a=>a.id===w.accountId),account=accounts[0];
  if(accounts.length!==1||account.type!=='pr_deductible'||!date(account.opened)||account.opened>w.date){pending.push('IRA-home-deferral-account');continue;}
  if(!date(w.date)||!w.date.startsWith('2026-')||!date(r.paidDate)||r.paidDate<w.date||(Date.parse(r.paidDate+'T00:00:00Z')-Date.parse(w.date+'T00:00:00Z'))/86400000>15){pending.push('IRA-home-deferral-fifteen-days');continue;}
  const gross=money(r.certifiedGross.cents),basis=money(r.certifiedExemptBasis.cents);
  if(gross===0n||gross!==money(w.amountCents)||money(r.certifiedWithheld.cents)!==0n||basis>gross||money(r.certifiedHomeUse.cents)!==gross){pending.push('IRA-home-deferral-complete-proceeds');continue;}
  const taxable=gross-basis;
  if((basis>0n&&(r.distributionBasisAllocationReviewed!==true||!r.certifiedTaxable?.verified||r.noConversionInheritanceOrOtherSpecialEventReviewed!==true))||(basis===0n&&!r.zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed&&r.noConversionInheritanceOrOtherSpecialEventReviewed!==true)||(r.certifiedTaxable&&(!r.certifiedTaxable.verified||money(r.certifiedTaxable.cents)!==taxable))){pending.push('IRA-home-deferral-basis-allocation');continue;}
  const institution=proof(r.documentId,r.documentVersion);
  const contract=proof(construction?r.constructionContractDocumentId:r.purchaseOptionDocumentId,construction?r.constructionContractDocumentVersion:r.purchaseOptionDocumentVersion);
  const application=proof(construction?r.constructionPaymentDocumentId:r.deedDocumentId,construction?r.constructionPaymentDocumentVersion:r.deedDocumentVersion);
  const line=JSON.stringify([institution&&/^[a-f0-9]{64}$/i.test(institution.sha256)?institution.sha256.toLowerCase():r.documentId,r.certificateLineId.trim()]);
  if(!institution||!contract||!application||!r.certificateLineId.trim()||lines.has(line)||institution.movementId!==null){pending.push('IRA-home-deferral-current-evidence');continue;}
  if(source.statements.some(s=>s.year===2026&&s.documentId===r.documentId&&['received','corrected'].includes(s.status)&&source.links.some(l=>l.statementId===s.id&&source.movements.some(m=>m.id===l.movementId&&m.kind==='income'&&!m.deletedAt)))){pending.push('IRA-home-deferral-income-already-linked');continue;}
  if(properties.has(r.taxpayerId)&&properties.get(r.taxpayerId)!==r.propertyRef.trim()){pending.push('IRA-home-deferral-single-first-residence');continue;}
  const applicationKey=/^[a-f0-9]{64}$/i.test(application.sha256)?application.sha256.toLowerCase():application.id;
  const documentedTotal=money(r.certifiedDeedIraTotal.cents),previous=documentTotals.get(applicationKey);
  if(documentedTotal===0n||previous&&(previous.total!==documentedTotal||previous.propertyRef!==r.propertyRef.trim())){pending.push('IRA-home-deferral-deed-total');continue;}
  documentTotals.set(applicationKey,{total:documentedTotal,used:(previous?.used??0n)+gross,propertyRef:r.propertyRef.trim()});
  properties.set(r.taxpayerId,r.propertyRef.trim());used.add(w.id);lines.add(line);deferred+=taxable;exempt+=basis;grossTotal+=gross;
  if(taxable>0n)obligations.push({originYear:2026,id:r.id,taxpayerId:r.taxpayerId,propertyRef:r.propertyRef.trim(),withdrawalId:w.id,withdrawalVersion:w.version,amountCents:safe(taxable),grossCents:safe(gross),exemptBasisCents:safe(basis),purpose,documentRefs:[institution,contract,application].map(d=>({id:d.id,version:d.version})),documentIds:[...new Set([institution.id,contract.id,application.id])],status:'review-required',reason:'prior-year-review'});
 }
 for(const document of documentTotals.values())if(document.total!==document.used)pending.push('IRA-home-deferral-deed-total');
 const ok=!pending.length;
 return {ruleVersion:PR_2026_IRA_HOME_RULES.id,pending:[...new Set(pending)],deferredIncomeCents:ok?safe(deferred):null,exemptBasisCents:ok?safe(exempt):null,reviewedGrossCents:ok?safe(grossTotal):null,obligations:ok?obligations:[],
 source:ok&&rows.length&&source.ira?{...source,ira:{...source.ira,withdrawals:source.ira.withdrawals.filter(w=>!used.has(w.id))}}:source};
}
