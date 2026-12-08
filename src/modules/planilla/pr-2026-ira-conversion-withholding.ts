import type {IraPrSourceElectionProof2026,IraOrdinaryInterestCredit2026} from './pr-2026-ira-ordinary-withdrawals';
import {coordinateIraBankQuarterExclusion2026} from './pr-2026-ira-bank-quarter-coordination';
import {PR_2026_IRA_BANK_ELECTION_RULE,iraBankElectionQuarterTemplate2026,type IraBankElectionQuarterReview2026} from './pr-2026-ira-bank-election';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';

/** Certified bank-interest evidence for ordinary income or a documented election.
 * Source exclusions are coordinated across the same owner and quarter; actual
 * retention requires its financial adjustment. Penalties and fees are excluded. */
export type IraConversionBankElection2026=Pick<IraPrSourceElectionProof2026,'electionDocumentId'|'electionDocumentVersion'|'electionDate'|'electionExercisedBeforeTrusteePaymentReviewed'|'preferentialTaxRetainedAndRemittedByTrusteeReviewed'|'preferentialWithholdingNotPenaltyReviewed'>&{bankOnlyDistributionReviewed:boolean};
export type IraConversionBankWithholding2026={taxTreatment?:'ordinary'|'preferential';bankElectionReview?:IraConversionBankElection2026;retentionMode?:'retained'|'none';certifiedNoWithholdingReviewed?:boolean;
 certifiedExclusionAtSource?:ConfirmedMoney;bankQuarterReview?:IraBankElectionQuarterReview2026;noFeesReviewed?:boolean;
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
export type IraConversionWithholdingContext2026={taxpayerId?:string;originAccountId:string;date:string;grossCents:number;allocatedBaseCents:number;netTransferredCents:number};

/** Read-only evidence verifier. This does not activate a return calculation:
 * annual exclusion allocation must be coordinated across ALL IRA distributions.
 */
export function verifyIraConversionBankWithholding2026(
 source:TaxSnapshot,proof:IraConversionBankWithholding2026,context:IraConversionWithholdingContext2026,
 reservedAdjustmentIds:readonly string[]=[],
){
 const preferential=proof.taxTreatment==='preferential';
 const noWithholding=proof.retentionMode==='none',atSourceFact=proof.certifiedExclusionAtSource??{cents:0,verified:proof.noFeesAndNoExclusionAtSourceReviewed===true},sourceExclusion=atSourceFact.cents>0;
 const pending:string[]=[];
 let interestCreditReview:IraOrdinaryInterestCredit2026|null=null;
 let withheldCents:number|null=null;
 let evidenceLineKey:string|null=null;
 const origins=source.ira?.accounts.filter(a=>a.id===context.originAccountId)??[],origin=origins[0];
 const validDate=/^2026-\d{2}-\d{2}$/.test(context.date)&&Number.isFinite(Date.parse(context.date+'T00:00:00Z'))&&new Date(context.date+'T00:00:00Z').toISOString().slice(0,10)===context.date;
 if(source.year!==2026||!source.ira||source.ira.problems.length||origins.length!==1||origin.type!=='pr_deductible'||!validDate||origin.opened>context.date)pending.push('IRA-conversion-withholding-source');
 if((preferential?proof.ordinaryReturnElectionAndCurrentYearInterestReviewed!==false:!proof.ordinaryReturnElectionAndCurrentYearInterestReviewed)||proof.taxTreatment!==undefined&&!['ordinary','preferential'].includes(proof.taxTreatment)||!!proof.bankElectionReview!==preferential||!proof.noOtherWithholdingCategoriesIncludedReviewed||(noWithholding?proof.certifiedNoWithholdingReviewed!==true||proof.retainedAndRemittedNotPenaltyOrFinalTaxReviewed!==false:preferential?proof.retainedAndRemittedNotPenaltyOrFinalTaxReviewed!==false||proof.certifiedNoWithholdingReviewed===true:!proof.retainedAndRemittedNotPenaltyOrFinalTaxReviewed||proof.certifiedNoWithholdingReviewed===true)||proof.retentionMode!==undefined&&!['retained','none'].includes(proof.retentionMode)||(sourceExclusion?proof.noFeesReviewed!==true||proof.noFeesAndNoExclusionAtSourceReviewed!==false:!proof.noFeesAndNoExclusionAtSourceReviewed)||!proof.otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed)pending.push('IRA-conversion-withholding-category');
 const docs=source.documents.filter(d=>d.id===proof.documentId&&!d.deletedAt),doc=docs[0];
 if(docs.length!==1||doc.version!==proof.documentVersion||!['received','corrected'].includes(doc.status)||source.documents.some(d=>d.supersedesId===proof.documentId&&!d.deletedAt)||!proof.certificateLineId.trim())pending.push('IRA-conversion-withholding-document');
 else evidenceLineKey=JSON.stringify([/^[a-f0-9]{64}$/i.test(doc.sha256)?doc.sha256.toLowerCase():doc.id,proof.certificateLineId.trim()]);
 if(preferential){const e=proof.bankElectionReview,ds=e?source.documents.filter(d=>d.id===e.electionDocumentId&&!d.deletedAt):[],ed=ds[0],edate=e?.electionDate??'',validElectionDate=/^\d{4}-\d{2}-\d{2}$/.test(edate)&&Number.isFinite(Date.parse(edate+'T00:00:00Z'))&&new Date(edate+'T00:00:00Z').toISOString().slice(0,10)===edate;if(!e||!e.bankOnlyDistributionReviewed||!e.electionExercisedBeforeTrusteePaymentReviewed||!e.preferentialWithholdingNotPenaltyReviewed||(noWithholding?e.preferentialTaxRetainedAndRemittedByTrusteeReviewed!==false:!e.preferentialTaxRetainedAndRemittedByTrusteeReviewed)||!validElectionDate||edate>context.date||ds.length!==1||ed.version!==e.electionDocumentVersion||!['received','corrected'].includes(ed.status)||source.documents.some(d=>d.supersedesId===e.electionDocumentId&&!d.deletedAt))pending.push('IRA-conversion-bank-election-evidence');}
 const adjustments=source.ira?.withdrawalAdjustments?.filter(a=>a.id===proof.adjustmentId)??[],adjustment=adjustments[0];
 if(noWithholding?proof.adjustmentId!=='':adjustments.length!==1||adjustment.reversed||adjustment.accountId!==context.originAccountId||adjustment.date!==context.date||reservedAdjustmentIds.includes(proof.adjustmentId))pending.push('IRA-conversion-withholding-adjustment');
 try{
  if(!proof.certifiedWithheld.verified||!proof.certifiedEligibleBankInterest.verified||!proof.certifiedAnnualExclusionAppliedElsewhere.verified||!atSourceFact.verified)pending.push('IRA-conversion-withholding-certified');
  const gross=money(context.grossCents),base=money(context.allocatedBaseCents),net=money(context.netTransferredCents),withheld=money(proof.certifiedWithheld.cents),interest=money(proof.certifiedEligibleBankInterest.cents),outside=money(proof.certifiedAnnualExclusionAppliedElsewhere.cents),atSource=money(atSourceFact.cents);
  if(preferential&&(interest!==gross-base||noWithholding&&interest!==atSource))pending.push('IRA-conversion-bank-election-pure-interest');
  if(base>0n&&proof.accountBasisExcludesAnnualBankExclusionReviewed!==true)pending.push('IRA-conversion-withholding-basis-and-exclusion');
  if(gross===0n||net===0n||base>gross||(noWithholding?withheld!==0n:withheld===0n)||withheld>gross||gross-withheld!==net||interest===0n||interest>gross-base||(atSource>interest||(!noWithholding&&interest-atSource!==withheld*10n)||(noWithholding&&atSource>0n&&interest!==atSource))||outside>10000n||(!noWithholding&&adjustment?.amountCents!==-proof.certifiedWithheld.cents))pending.push('IRA-conversion-withholding-reconciliation');
  const quarter=coordinateIraBankQuarterExclusion2026(source,[{id:'conversion-proof',taxpayerId:context.taxpayerId??'a',paymentDate:context.date,certifiedEligibleInterest:proof.certifiedEligibleBankInterest,certifiedExclusionAtSource:atSourceFact,quarterReview:proof.bankQuarterReview}],[context.taxpayerId??'a']);pending.push(...quarter.pending);
  if(!pending.length){
   withheldCents=safe(withheld);
   interestCreditReview={sourceKind:preferential?'eligible-bank-interest-preferential-election':noWithholding?'eligible-bank-interest-ordinary-no-withholding':'eligible-bank-interest-ordinary-election',certifiedEligibleTaxableInterest:{...proof.certifiedEligibleBankInterest},certifiedAnnualExclusionAtSource:{...atSourceFact},...proof.bankQuarterReview?{bankQuarterReview:proof.bankQuarterReview}:{},annualExclusionAllocation:proof.annualExclusionAllocation?{...proof.annualExclusionAllocation}:undefined,accountBasisExcludesAnnualBankExclusionReviewed:proof.accountBasisExcludesAnnualBankExclusionReviewed===true,ordinaryReturnElectionAndCurrentYearInterestReviewed:!preferential,noOtherWithholdingCategoriesIncludedReviewed:true,exclusionDocumentId:proof.documentId,exclusionDocumentVersion:proof.documentVersion,exclusionCertificateLineId:proof.certificateLineId,certifiedAnnualExclusionAppliedElsewhere:{...proof.certifiedAnnualExclusionAppliedElsewhere},otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:true};
  }
 }catch{pending.push('IRA-conversion-withholding-invalid-amount');}
 return {preferentialRateBasisPoints:!pending.length&&preferential?PR_2026_IRA_BANK_ELECTION_RULE.rateBasisPoints:undefined,pending:[...new Set(pending)],withheldCents,interestCreditReview,evidenceLineKey:pending.length?null:evidenceLineKey,adjustmentId:pending.length||noWithholding?null:proof.adjustmentId,financialWrites:false as const,annualIntegrationReady:false as const};
}

export function iraConversionBankWithholdingTemplate2026(documentId='',documentVersion=0,certificateLineId='',retentionMode:'retained'|'none'='retained'):IraConversionBankWithholding2026{return {certifiedExclusionAtSource:{cents:0,verified:false},noFeesReviewed:false,retentionMode,certifiedNoWithholdingReviewed:false,accountBasisExcludesAnnualBankExclusionReviewed:false,documentId,documentVersion,certificateLineId,adjustmentId:'',certifiedWithheld:{cents:0,verified:false},certifiedEligibleBankInterest:{cents:0,verified:false},certifiedAnnualExclusionAppliedElsewhere:{cents:0,verified:false},annualExclusionAllocation:{cents:0,verified:false},ordinaryReturnElectionAndCurrentYearInterestReviewed:false,noOtherWithholdingCategoriesIncludedReviewed:false,retainedAndRemittedNotPenaltyOrFinalTaxReviewed:false,noFeesAndNoExclusionAtSourceReviewed:false,otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:false};}

/** A changed source exclusion invalidates the previous zero/exclusion approval.
 * Confirming an unchanged amount preserves the already-reviewed quarter. */
export function changeIraConversionSourceExclusion2026(proof:IraConversionBankWithholding2026,value:ConfirmedMoney):IraConversionBankWithholding2026{
 if((proof.certifiedExclusionAtSource?.cents??0)===value.cents)return {...proof,certifiedExclusionAtSource:{...value}};
 const {bankQuarterReview:discarded,...rest}=proof;void discarded;
 return {...rest,certifiedExclusionAtSource:{...value},noFeesAndNoExclusionAtSourceReviewed:false,noFeesReviewed:false,...value.cents>0?{bankQuarterReview:iraBankElectionQuarterTemplate2026()}:{}};
}

export function iraConversionBankElectionTemplate2026():IraConversionBankElection2026{return {electionDocumentId:'',electionDocumentVersion:0,electionDate:'',bankOnlyDistributionReviewed:false,electionExercisedBeforeTrusteePaymentReviewed:false,preferentialTaxRetainedAndRemittedByTrusteeReviewed:false,preferentialWithholdingNotPenaltyReviewed:false};}
export function changeIraConversionBankRetentionMode2026(proof:IraConversionBankWithholding2026,retentionMode:'retained'|'none'):IraConversionBankWithholding2026{return {...proof,retentionMode,adjustmentId:'',certifiedWithheld:{...proof.certifiedWithheld,verified:false},certifiedNoWithholdingReviewed:false,retainedAndRemittedNotPenaltyOrFinalTaxReviewed:false,...proof.bankElectionReview?{bankElectionReview:{...proof.bankElectionReview,preferentialTaxRetainedAndRemittedByTrusteeReviewed:false}}:{}};}
