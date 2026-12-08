import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {IraOrdinaryInterestCredit2026} from './pr-2026-ira-ordinary-withdrawals';
import {money,safe} from './pr-2026-exact';

/** Ordinary bank-interest credit only. Preferential tax, penalties, commissions,
 * and exclusion already applied at source need their own coordinated review. */
export type IraConversionBankWithholding2026={
 documentId:string;documentVersion:number;certificateLineId:string;
 adjustmentId:string;certifiedWithheld:ConfirmedMoney;
 certifiedEligibleBankInterest:ConfirmedMoney;
 certifiedAnnualExclusionAppliedElsewhere:ConfirmedMoney;
 annualExclusionAllocation?:ConfirmedMoney;accountBasisExcludesAnnualBankExclusionReviewed?:boolean;
 ordinaryReturnElectionAndCurrentYearInterestReviewed:boolean;
 noOtherWithholdingCategoriesIncludedReviewed:boolean;
 retainedAndRemittedNotPenaltyOrFinalTaxReviewed:boolean;
 noFeesAndNoExclusionAtSourceReviewed:boolean;
 otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:boolean;
};
export type IraConversionWithholdingContext2026={originAccountId:string;date:string;grossCents:number;allocatedBaseCents:number;netTransferredCents:number};

/** Read-only evidence verifier. This does not activate a return calculation:
 * annual exclusion allocation must be coordinated across ALL IRA distributions.
 */
export function verifyIraConversionBankWithholding2026(
 source:TaxSnapshot,proof:IraConversionBankWithholding2026,context:IraConversionWithholdingContext2026,
 reservedAdjustmentIds:readonly string[]=[],
){
 const pending:string[]=[];
 let interestCreditReview:IraOrdinaryInterestCredit2026|null=null;
 let withheldCents:number|null=null;
 let evidenceLineKey:string|null=null;
 const origins=source.ira?.accounts.filter(a=>a.id===context.originAccountId)??[],origin=origins[0];
 const validDate=/^2026-\d{2}-\d{2}$/.test(context.date)&&Number.isFinite(Date.parse(context.date+'T00:00:00Z'))&&new Date(context.date+'T00:00:00Z').toISOString().slice(0,10)===context.date;
 if(source.year!==2026||!source.ira||source.ira.problems.length||origins.length!==1||origin.type!=='pr_deductible'||!validDate||origin.opened>context.date)pending.push('IRA-conversion-withholding-source');
 if(!proof.ordinaryReturnElectionAndCurrentYearInterestReviewed||!proof.noOtherWithholdingCategoriesIncludedReviewed||!proof.retainedAndRemittedNotPenaltyOrFinalTaxReviewed||!proof.noFeesAndNoExclusionAtSourceReviewed||!proof.otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed)pending.push('IRA-conversion-withholding-category');
 const docs=source.documents.filter(d=>d.id===proof.documentId&&!d.deletedAt),doc=docs[0];
 if(docs.length!==1||doc.version!==proof.documentVersion||!['received','corrected'].includes(doc.status)||source.documents.some(d=>d.supersedesId===proof.documentId&&!d.deletedAt)||!proof.certificateLineId.trim())pending.push('IRA-conversion-withholding-document');
 else evidenceLineKey=JSON.stringify([/^[a-f0-9]{64}$/i.test(doc.sha256)?doc.sha256.toLowerCase():doc.id,proof.certificateLineId.trim()]);
 const adjustments=source.ira?.withdrawalAdjustments?.filter(a=>a.id===proof.adjustmentId)??[],adjustment=adjustments[0];
 if(adjustments.length!==1||adjustment.reversed||adjustment.accountId!==context.originAccountId||adjustment.date!==context.date||reservedAdjustmentIds.includes(proof.adjustmentId))pending.push('IRA-conversion-withholding-adjustment');
 try{
  if(!proof.certifiedWithheld.verified||!proof.certifiedEligibleBankInterest.verified||!proof.certifiedAnnualExclusionAppliedElsewhere.verified)pending.push('IRA-conversion-withholding-certified');
  const gross=money(context.grossCents),base=money(context.allocatedBaseCents),net=money(context.netTransferredCents),withheld=money(proof.certifiedWithheld.cents),interest=money(proof.certifiedEligibleBankInterest.cents),outside=money(proof.certifiedAnnualExclusionAppliedElsewhere.cents);
  if(base>0n&&proof.accountBasisExcludesAnnualBankExclusionReviewed!==true)pending.push('IRA-conversion-withholding-basis-and-exclusion');
  if(gross===0n||net===0n||base>gross||withheld===0n||withheld>gross||gross-withheld!==net||interest>gross-base||interest!==withheld*10n||outside>10000n||adjustment?.amountCents!==-proof.certifiedWithheld.cents)pending.push('IRA-conversion-withholding-reconciliation');
  if(!pending.length){
   withheldCents=safe(withheld);
   interestCreditReview={sourceKind:'eligible-bank-interest-ordinary-election',certifiedEligibleTaxableInterest:{...proof.certifiedEligibleBankInterest},certifiedAnnualExclusionAtSource:{cents:0,verified:true},annualExclusionAllocation:proof.annualExclusionAllocation?{...proof.annualExclusionAllocation}:undefined,accountBasisExcludesAnnualBankExclusionReviewed:proof.accountBasisExcludesAnnualBankExclusionReviewed===true,ordinaryReturnElectionAndCurrentYearInterestReviewed:true,noOtherWithholdingCategoriesIncludedReviewed:true,exclusionDocumentId:proof.documentId,exclusionDocumentVersion:proof.documentVersion,exclusionCertificateLineId:proof.certificateLineId,certifiedAnnualExclusionAppliedElsewhere:{...proof.certifiedAnnualExclusionAppliedElsewhere},otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:true};
  }
 }catch{pending.push('IRA-conversion-withholding-invalid-amount');}
 return {pending:[...new Set(pending)],withheldCents,interestCreditReview,evidenceLineKey:pending.length?null:evidenceLineKey,adjustmentId:pending.length?null:proof.adjustmentId,financialWrites:false as const,annualIntegrationReady:false as const};
}

export function iraConversionBankWithholdingTemplate2026(documentId='',documentVersion=0,certificateLineId=''):IraConversionBankWithholding2026{return {accountBasisExcludesAnnualBankExclusionReviewed:false,documentId,documentVersion,certificateLineId,adjustmentId:'',certifiedWithheld:{cents:0,verified:false},certifiedEligibleBankInterest:{cents:0,verified:false},certifiedAnnualExclusionAppliedElsewhere:{cents:0,verified:false},annualExclusionAllocation:{cents:0,verified:false},ordinaryReturnElectionAndCurrentYearInterestReviewed:false,noOtherWithholdingCategoriesIncludedReviewed:false,retainedAndRemittedNotPenaltyOrFinalTaxReviewed:false,noFeesAndNoExclusionAtSourceReviewed:false,otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:false};}
