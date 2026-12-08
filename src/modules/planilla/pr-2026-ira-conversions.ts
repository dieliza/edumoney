import {verifyIraConversionBankWithholding2026,iraConversionBankWithholdingTemplate2026,type IraConversionBankWithholding2026} from './pr-2026-ira-conversion-withholding';
import type {IraOrdinaryInterestCredit2026} from './pr-2026-ira-ordinary-withdrawals';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_IRA_CONVERSION_RULE={id:'PR-2026-IRA-direct-conversion-evidence.3',year:2026,section:'1081.03(d)(4)(A),(B),(C),(e)(1)',regulation:'1081.03(d)-2(b)(2),(c)',earlyPenaltyApplies:false} as const;
export type DirectIraConversion2026={withholdingTreatment?:'none'|'ordinary-bank-interest'|'ordinary-bank-no-withholding';bankWithholdingReview?:IraConversionBankWithholding2026;conversionKind?:'direct'|'indirect';withdrawalId?:string;withdrawalVersion?:number;birthDate?:string;birthAndDisbursementReviewed?:boolean;institutionNamedDisbursementReviewed?:boolean;id:string;taxpayerId:string;contributionId:string;contributionVersion:number;originAccountVersion:number;destinationAccountVersion:number;documentId:string;documentVersion:number;certificateLineId:string;certifiedGross:ConfirmedMoney;certifiedAllocatedBase:ConfirmedMoney;certifiedTaxable:ConfirmedMoney;sameOwnerInstitutionQualifiedPrConversionReviewed:boolean;directInstitutionsAndNoCashReceivedReviewed:boolean;ordinaryIncomeWithoutPreferentialElectionReviewed:boolean;noInheritanceExcessPrepaidTaxOrOtherSpecialEventReviewed:boolean;allocatedBaseForThisDistributionReviewed:boolean;noSourceWithholdingOrFeesReviewed:boolean;noSeparateFinancialIncomeRecordedReviewed:boolean};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Read-only evidence for ordinary PR deductible->nondeductible conversions, direct or fully reinvested within60 days.
 * Tax recognition and exclusion from new annual contributions are distinct. This
 * helper neither transfers cash nor supplies an annual return by itself.
 */
export function reviewDirectIraConversions2026(source:TaxSnapshot,rows:DirectIraConversion2026[],owners:readonly string[]=['a'],reservedAdjustmentIds:readonly string[]=[]){
 const adjustments=new Set(reservedAdjustmentIds);const pending:string[]=[],ids=new Set<string>(),transfers=new Set<string>(),lines=new Set<string>(),withdrawals=new Set<string>(),destinations=new Set<string>();let taxable=0n;
 const reviewed:{withheldCents:number;interestCreditReview?:IraOrdinaryInterestCredit2026;withdrawalId?:string;id:string;taxpayerId:string;contributionId:string;contributionVersion:number;documentId:string;documentVersion:number;certificateLineId:string;date:string;grossCents:number;baseCents:number;taxableCents:number;destinationAccountId:string}[]=[];
 if(source.year!==2026||rows.length&&!source.ira||source.ira?.problems.length)pending.push('IRA-conversion-current-source');
 for(const r of rows){
  const indirect=r.conversionKind==='indirect';
  if(r.withholdingTreatment!==undefined&&!['none','ordinary-bank-interest','ordinary-bank-no-withholding'].includes(r.withholdingTreatment)||r.bankWithholdingReview&&!['ordinary-bank-interest','ordinary-bank-no-withholding'].includes(r.withholdingTreatment??'')||!r.bankWithholdingReview&&['ordinary-bank-interest','ordinary-bank-no-withholding'].includes(r.withholdingTreatment??'')||r.bankWithholdingReview&&(r.bankWithholdingReview.retentionMode??'retained')!==(r.withholdingTreatment==='ordinary-bank-no-withholding'?'none':'retained')||r.conversionKind!==undefined&&!['direct','indirect'].includes(r.conversionKind)||!r.id.trim()||ids.has(r.id)||transfers.has(r.contributionId)||!owners.includes(r.taxpayerId)||!r.sameOwnerInstitutionQualifiedPrConversionReviewed||(indirect?r.directInstitutionsAndNoCashReceivedReviewed!==false:!r.directInstitutionsAndNoCashReceivedReviewed)||!r.ordinaryIncomeWithoutPreferentialElectionReviewed||!r.noInheritanceExcessPrepaidTaxOrOtherSpecialEventReviewed||!r.allocatedBaseForThisDistributionReviewed||(r.bankWithholdingReview?r.noSourceWithholdingOrFeesReviewed!==false:!r.noSourceWithholdingOrFeesReviewed)||!r.noSeparateFinancialIncomeRecordedReviewed){pending.push('IRA-conversion-scope');continue;}
  ids.add(r.id);transfers.add(r.contributionId);
  const cs=source.ira?.contributions.filter(c=>c.id===r.contributionId&&!c.reversed)??[],c=cs[0];
  if(cs.length!==1||c.version!==r.contributionVersion||c.taxYear!==2026||!date(c.date)||!c.date.startsWith('2026-')||(indirect?!!c.rolloverOriginAccountId:!c.rolloverOriginAccountId)){pending.push('IRA-conversion-current-transfer');continue;}
  const ws=indirect?source.ira!.withdrawals.filter(w=>w.id===r.withdrawalId):[],w=ws[0];
  if(indirect&&(ws.length!==1||w.version!==r.withdrawalVersion||withdrawals.has(w.id)||!date(w.date)||!w.date.startsWith('2026-')||w.date>c.date||(Date.parse(c.date+'T00:00:00Z')-Date.parse(w.date+'T00:00:00Z'))/86400000>60||w.amountCents!==c.amountCents)){pending.push('IRA-conversion-indirect-window-and-transfer');continue;}

  const originId=indirect?w.accountId:c.rolloverOriginAccountId,origins=source.ira!.accounts.filter(a=>a.id===originId),dest=source.ira!.accounts.filter(a=>a.id===c.accountId),a=origins[0],b=dest[0];
  if(origins.length!==1||dest.length!==1||a.id===b.id||a.type!=='pr_deductible'||b.type!=='pr_nondeductible'||a.version!==r.originAccountVersion||b.version!==r.destinationAccountVersion||!date(a.opened)||!date(b.opened)||a.opened>(indirect?w.date:c.date)||b.opened>c.date){pending.push('IRA-conversion-account-evidence');continue;}
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),d=docs[0];
  if(docs.length!==1||d.version!==r.documentVersion||!['received','corrected'].includes(d.status)||source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)||!r.certificateLineId.trim()){pending.push('IRA-conversion-current-document');continue;}
  const key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id,r.certificateLineId.trim()]);
  if(lines.has(key)){pending.push('IRA-conversion-document-line-reuse');continue;}lines.add(key);
  const statementIds=new Set(source.statements.filter(s=>s.documentId===d.id).map(s=>s.id));
  const linked=new Set(source.links.filter(l=>statementIds.has(l.statementId)).map(l=>l.movementId));
  for(const e of source.entries.filter(e=>e.documentId===d.id))if(e.movementId)linked.add(e.movementId);
  if(d.movementId||source.movements.some(m=>!m.deletedAt&&m.kind==='income'&&linked.has(m.id))){pending.push('IRA-conversion-separate-income');continue;}
  if(!r.certifiedGross.verified||!r.certifiedAllocatedBase.verified||!r.certifiedTaxable.verified){pending.push('IRA-conversion-certified-basis');continue;}
  const gross=money(r.certifiedGross.cents),base=money(r.certifiedAllocatedBase.cents),income=money(r.certifiedTaxable.cents);
  let withheld=0n,interestCreditReview:IraOrdinaryInterestCredit2026|undefined;
  if(r.bankWithholdingReview){const proof=r.bankWithholdingReview,result=verifyIraConversionBankWithholding2026(source,proof,{taxpayerId:r.taxpayerId,originAccountId:a.id,date:indirect?w.date:c.date,grossCents:r.certifiedGross.cents,allocatedBaseCents:r.certifiedAllocatedBase.cents,netTransferredCents:c.amountCents},[...adjustments]);if(result.pending.length||proof.documentId!==r.documentId||proof.documentVersion!==r.documentVersion||proof.certificateLineId.trim()!==r.certificateLineId.trim()){pending.push(...result.pending,'IRA-conversion-withholding-current-evidence');continue;}withheld=BigInt(result.withheldCents!);interestCreditReview=result.interestCreditReview!;if(result.adjustmentId)adjustments.add(result.adjustmentId);}
  if(gross===0n||gross-withheld!==money(c.amountCents)||base>gross||income!==gross-base){pending.push('IRA-conversion-certified-basis');continue;}
  taxable+=income;destinations.add(c.accountId);if(indirect)withdrawals.add(w.id);reviewed.push({withheldCents:safe(withheld),...interestCreditReview?{interestCreditReview}:{},...indirect?{withdrawalId:w.id}:{},id:r.id,taxpayerId:r.taxpayerId,contributionId:c.id,contributionVersion:c.version,documentId:d.id,documentVersion:d.version,certificateLineId:r.certificateLineId,date:indirect?w.date:c.date,grossCents:safe(gross),baseCents:safe(base),taxableCents:safe(income),destinationAccountId:c.accountId});
 }
 return {ruleVersion:PR_2026_IRA_CONVERSION_RULE.id,pending:[...new Set(pending)],reviewed:pending.length?[]:reviewed,conversionTaxableCents:pending.length?null:safe(taxable),excludedContributionIds:pending.length?[]:[...transfers],excludedWithdrawalIds:pending.length?[]:[...withdrawals],destinationAccountIds:pending.length?[]:[...destinations],usedAdjustmentIds:pending.length?[]:[...adjustments].filter(id=>!reservedAdjustmentIds.includes(id)),financialWrites:false as const,annualIntegrationReady:false as const};
}
export type DirectIraConversionProof2026=Omit<DirectIraConversion2026,'conversionKind'|'withdrawalId'|'withdrawalVersion'|'birthDate'|'birthAndDisbursementReviewed'|'institutionNamedDisbursementReviewed'|'id'|'taxpayerId'|'contributionId'|'contributionVersion'|'documentId'|'documentVersion'|'certificateLineId'>;
export const directIraConversionProofTemplate2026=():DirectIraConversionProof2026=>({withholdingTreatment:'none',originAccountVersion:0,destinationAccountVersion:0,certifiedGross:{cents:0,verified:false},certifiedAllocatedBase:{cents:0,verified:false},certifiedTaxable:{cents:0,verified:false},sameOwnerInstitutionQualifiedPrConversionReviewed:false,directInstitutionsAndNoCashReceivedReviewed:false,ordinaryIncomeWithoutPreferentialElectionReviewed:false,noInheritanceExcessPrepaidTaxOrOtherSpecialEventReviewed:false,allocatedBaseForThisDistributionReviewed:false,noSourceWithholdingOrFeesReviewed:false,noSeparateFinancialIncomeRecordedReviewed:false});
/** Selecting a transfer again preserves amounts, but requires current evidence. */
export function resetDirectIraConversionTransfer2026(proof:DirectIraConversionProof2026,originAccountVersion:number,destinationAccountVersion:number):DirectIraConversionProof2026{
 const {bankWithholdingReview:discarded,...rest}=proof;void discarded;
 return {...rest,...directIraConversionProofTemplate2026(),originAccountVersion,destinationAccountVersion,certifiedGross:{...proof.certifiedGross,verified:false},certifiedAllocatedBase:{...proof.certifiedAllocatedBase,verified:false},certifiedTaxable:{...proof.certifiedTaxable,verified:false}};
}

export function changeIraConversionWithholding2026(proof:DirectIraConversionProof2026,treatment:'none'|'ordinary-bank-interest'|'ordinary-bank-no-withholding',documentId:string,documentVersion:number,certificateLineId:string):DirectIraConversionProof2026{
 const reset=resetDirectIraConversionTransfer2026(proof,proof.originAccountVersion,proof.destinationAccountVersion);
 return {...reset,withholdingTreatment:treatment,...treatment!=='none'?{bankWithholdingReview:iraConversionBankWithholdingTemplate2026(documentId,documentVersion,certificateLineId,treatment==='ordinary-bank-no-withholding'?'none':'retained')}:{}};
}
