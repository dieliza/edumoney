import {verifyIraBankElection2026,type IraBankElectionQuarterReview2026} from './pr-2026-ira-bank-election';
import {reviewIraPrSourceElection2026,iraPublicRetireeReviewTemplate2026,type IraElectionCategory2026,type IraPrSourceElection2026} from './pr-2026-ira-pr-source-election';
import {prepareIraBankExclusion2026,iraInterestTreatment2026} from './pr-2026-ira-bank-exclusion';
import {verifyIraPenaltyException2026,type IraPenaltyException2026} from './pr-2026-ira-penalty-exceptions';
import {cents} from '../../core/money';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {ActivityAssignment} from './pr-2026-annex-workpaper';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_ORDINARY_IRA_WITHDRAWAL_RULES={id:'PR-2026-IRA-ordinary-withdrawal.11',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.02(a)(7);1081.02(b)(4);1081.02(d)(1)(A);1081.02(g)(1);1031.02(a)(13)',penaltyFreeAgeAtPayment:60,earlyPenaltyBasisPoints:1000} as const;
export type IraEarlyPenalty2026={documentId:string;documentVersion:number;adjustmentId:string;certifiedPenalty:ConfirmedMoney;noPenaltyExceptionAppliesReviewed:boolean;penaltyRetainedAndRemittedByTrusteeReviewed:boolean;notOrdinaryWithholdingCreditReviewed:boolean};
export type IraOrdinaryInterestCredit2026={bankQuarterReview?:IraBankElectionQuarterReview2026;sourceKind:'eligible-bank-interest-preferential-election'|'eligible-bank-interest-ordinary-election'|'eligible-bank-interest-ordinary-no-withholding'|'other-pending';certifiedEligibleTaxableInterest:ConfirmedMoney;certifiedAnnualExclusionAtSource?:ConfirmedMoney;annualExclusionAllocation?:ConfirmedMoney;accountBasisExcludesAnnualBankExclusionReviewed?:boolean;ordinaryReturnElectionAndCurrentYearInterestReviewed:boolean;noOtherWithholdingCategoriesIncludedReviewed:boolean;exclusionDocumentId:string;exclusionDocumentVersion:number;exclusionCertificateLineId:string;certifiedAnnualExclusionAppliedElsewhere:ConfirmedMoney;otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:boolean};
export type IraInheritedOrdinaryReview2026={deathDate:string;deathDocumentId:string;deathDocumentVersion:number;beneficiaryDocumentId:string;beneficiaryDocumentVersion:number;namedIndividualBeneficiaryAndQualifiedPrAccountReviewed:boolean;originalOwnerDeathNoSurvivingSpouseSuccessorReviewed:boolean;fiveYearWindowAndTrusteeComplianceReviewed:boolean;noPriorTermCertainAnnuityReviewed:boolean;noBeneficiaryOwnAccountElectionReviewed:boolean;noConversionRolloverExcessPrepaymentOrOtherSpecialEventReviewed:boolean;certifiedTaxBasisNotInheritedMarketValueReviewed:boolean};
export const inheritedOrdinaryReviewTemplate2026=():IraInheritedOrdinaryReview2026=>({deathDate:'',deathDocumentId:'',deathDocumentVersion:0,beneficiaryDocumentId:'',beneficiaryDocumentVersion:0,namedIndividualBeneficiaryAndQualifiedPrAccountReviewed:false,originalOwnerDeathNoSurvivingSpouseSuccessorReviewed:false,fiveYearWindowAndTrusteeComplianceReviewed:false,noPriorTermCertainAnnuityReviewed:false,noBeneficiaryOwnAccountElectionReviewed:false,noConversionRolloverExcessPrepaymentOrOtherSpecialEventReviewed:false,certifiedTaxBasisNotInheritedMarketValueReviewed:false});
export type IraPrSourceElectionProof2026=Pick<IraPrSourceElection2026,'electionCategory'|'publicRetireeReview'|'electionDocumentId'|'electionDocumentVersion'|'electionDate'|'institutionCertifiedPrSourceNonBankEarningsReviewed'|'noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed'|'electionExercisedBeforeTrusteePaymentReviewed'|'preferentialTaxRetainedAndRemittedByTrusteeReviewed'|'preferentialWithholdingNotPenaltyReviewed'> & {bankOnlyDistributionReviewed?:boolean;bankQuarterReview?:IraBankElectionQuarterReview2026};
export const iraPrSourceElectionProofTemplate2026=():IraPrSourceElectionProof2026=>({electionCategory:'pr-source-non-bank',bankOnlyDistributionReviewed:false,electionDocumentId:'',electionDocumentVersion:0,electionDate:'',institutionCertifiedPrSourceNonBankEarningsReviewed:false,noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed:false,electionExercisedBeforeTrusteePaymentReviewed:false,preferentialTaxRetainedAndRemittedByTrusteeReviewed:false,preferentialWithholdingNotPenaltyReviewed:false});
export function changeIraElectionCategory2026(proof:IraPrSourceElectionProof2026,category:IraElectionCategory2026):IraPrSourceElectionProof2026{
 if((proof.electionCategory??'pr-source-non-bank')===category)return {...proof,electionCategory:category};
 const rest={...proof};delete rest.publicRetireeReview;delete rest.bankQuarterReview;
 return {...rest,electionCategory:category,bankOnlyDistributionReviewed:false,institutionCertifiedPrSourceNonBankEarningsReviewed:false,electionExercisedBeforeTrusteePaymentReviewed:false,preferentialTaxRetainedAndRemittedByTrusteeReviewed:false,preferentialWithholdingNotPenaltyReviewed:false,...category==='pr-public-retiree-non-bank'?{publicRetireeReview:iraPublicRetireeReviewTemplate2026()}:{} };
}
export type OrdinaryIraWithdrawal2026={id:string;taxpayerId:string;withdrawalId:string;withdrawalVersion:number;birthDate:string;
 documentId:string;documentVersion:number;certificateLineId:string;existingIncomeMovementId:string|null;existingIncomeMovementVersion:number;
 prSourceElectionReview?:IraPrSourceElectionProof2026;inheritedOrdinaryReview?:IraInheritedOrdinaryReview2026;withdrawalAgeMode?:'own-pr-source-election10'|'beneficiary-age60-or-older'|'age60-or-older'|'early-ordinary-penalty-paid'|'early-documented-exception';penaltyExceptionReview?:IraPenaltyException2026;earlyPenaltyReview?:IraEarlyPenalty2026;interestTreatment?:'none-reviewed'|'eligible-reviewed'|'pending';interestCreditReview?:IraOrdinaryInterestCredit2026;withholdingAdjustmentId?:string;ordinaryWithholdingNotPenaltyOrFinalTaxReviewed?:boolean;
 distributionBasisAllocationReviewed?:boolean;certifiedTaxable?:ConfirmedMoney;
 certifiedGross:ConfirmedMoney;certifiedWithheld:ConfirmedMoney;certifiedExemptBasis:ConfirmedMoney;
 ownQualifiedPrDeductibleAccountReviewed:boolean;ordinaryRateWithoutPreferentialElectionReviewed:boolean;
 noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed:boolean;institutionGrossBasisDatesAndBirthReviewed:boolean;
 noSeparateIncomeRecordedReviewed:boolean;
};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Tax-only projection of ordinary cash with institution-certified taxable and exempt portions paid to the owner age60+ or before60 with the ordinary10% penalty separately evidenced as already retained/remitted.
 * It never posts a financial income or a second transfer. A linked existing income
 * is reused; otherwise the reviewer confirms the cash has no separate income row.
 * Exempt basis must be allocated to this distribution, not the whole account.
 * Withholding must reconcile to a distinct existing negative IRA adjustment.
 * Preferential/final tax and early-distribution penalties are not ordinary credits.
 */
export function reconcileOrdinaryIraWithdrawals2026(source:TaxSnapshot,rows:OrdinaryIraWithdrawal2026[],owners:readonly string[]=['a'],coordinatedBankExclusion?:ReturnType<typeof prepareIraBankExclusion2026>){
 const exemptionOwners=new Map<string,string>();
 const purposeTotals=new Map<string,{cost:bigint;used:bigint}>(),singleOwners=new Set<string>(),applications=new Set<string>();
 const adjustmentsUsed=new Set<string>(),views:NonNullable<TaxSnapshot['reviewedIraIncomeViews']>=[];
 const pending:string[]=[],ids=new Set<string>(),withdrawals=new Set<string>(),lines=new Set<string>(),incomes=new Set<string>(),births=new Map<string,string>();
 const additions:TaxSnapshot['movements']=[],entries:TaxSnapshot['entries']=[],assignments:ActivityAssignment[]=[];
 const incomeOwners:{movementId:string;movementVersion:number;documentId:string;documentVersion:number;certificateLineId:string;kind:'ordinary-retirement';ownerId:string;taxableAgi:ConfirmedMoney;taxYearNatureAndNoPreferentialRateReviewed:boolean}[]=[];
 let total=0n,exempt=0n,retained=0n,penalties=0n,preferentialRetained=0n;const preferentialPayments:{documentId:string;documentVersion:number;amountCents:number}[]=[];const taxableValues=new Map<string,number>(),exemptValues=new Map<string,bigint>();
 if(source.year!==2026||rows.length&&!source.ira)pending.push('IRA-ordinary-withdrawal-source');
 const bankExclusion=coordinatedBankExclusion??prepareIraBankExclusion2026(rows);pending.push(...bankExclusion.pending);
 for(const r of rows){
  const elected=r.withdrawalAgeMode==='own-pr-source-election10',bankElected=elected&&r.prSourceElectionReview?.electionCategory==='pr-bank-interest';
  if(elected){
   const e=r.prSourceElectionReview;if(!e||r.ordinaryRateWithoutPreferentialElectionReviewed||r.noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed||r.ordinaryWithholdingNotPenaltyOrFinalTaxReviewed||r.interestTreatment!==(bankElected?'eligible-reviewed':'none-reviewed')||!bankElected&&e.bankOnlyDistributionReviewed){pending.push('IRA-final-category-review');continue;}
   const election=bankElected?{pending:[]}:reviewIraPrSourceElection2026(source,[{...r,...e,certifiedAllocatedExemptBasis:r.certifiedExemptBasis,certifiedEligibleEarnings:r.certifiedTaxable??{cents:0,verified:false},certifiedPreferentialTaxRetained:r.certifiedWithheld,allocatedTaxBasisNotTotalAccountReviewed:r.distributionBasisAllocationReviewed===true,withholdingAdjustmentId:r.withholdingAdjustmentId??''}],owners,[...adjustmentsUsed]);
   if(election.pending.length){pending.push(...election.pending);continue;}
  }else if(r.prSourceElectionReview){pending.push('IRA-final-category-review');continue;}
  const inherited=r.withdrawalAgeMode==='beneficiary-age60-or-older';
  if(!r.id.trim()||ids.has(r.id)||withdrawals.has(r.withdrawalId)||!owners.includes(r.taxpayerId)||(!inherited&&!r.ownQualifiedPrDeductibleAccountReviewed)||(!elected&&!r.ordinaryRateWithoutPreferentialElectionReviewed)||(!inherited&&!elected&&!r.noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed)||!r.institutionGrossBasisDatesAndBirthReviewed||!r.certifiedGross.verified||!r.certifiedWithheld.verified||!r.certifiedExemptBasis.verified){pending.push('IRA-ordinary-withdrawal-scope');continue;}
  ids.add(r.id);
  const matches=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],w=matches[0];
  if(matches.length!==1||w.version!==r.withdrawalVersion){pending.push('IRA-ordinary-withdrawal-current-transfer');continue;}
  const accounts=source.ira!.accounts.filter(a=>a.id===w.accountId),a=accounts[0];
  if(accounts.length!==1||a.type!=='pr_deductible'||!date(a.opened)||a.opened>w.date){pending.push('IRA-ordinary-withdrawal-account');continue;}
  if(!date(w.date)||!w.date.startsWith('2026-')||!date(r.birthDate)||r.birthDate>w.date||(births.has(r.taxpayerId)&&births.get(r.taxpayerId)!==r.birthDate)){pending.push('IRA-ordinary-withdrawal-dates');continue;}
  births.set(r.taxpayerId,r.birthDate);
  const age=Number(w.date.slice(0,4))-Number(r.birthDate.slice(0,4))-(w.date.slice(5)<r.birthDate.slice(5)?1:0);
  const exception=r.withdrawalAgeMode==='early-documented-exception',early=r.withdrawalAgeMode==='early-ordinary-penalty-paid',ageMode=r.withdrawalAgeMode??'age60-or-older';
  if(!['own-pr-source-election10','age60-or-older','beneficiary-age60-or-older','early-ordinary-penalty-paid','early-documented-exception'].includes(ageMode)||age<60&&!early&&!exception||age>=60&&(early||exception)||!early&&r.earlyPenaltyReview||!exception&&r.penaltyExceptionReview){pending.push('IRA-ordinary-withdrawal-early-distribution');continue;}
  if(inherited){
   const h=r.inheritedOrdinaryReview;
   const currentDocument=(id:string,version:number)=>{const docs=source.documents.filter(d=>d.id===id&&!d.deletedAt);return docs.length===1&&docs[0].version===version&&['received','corrected'].includes(docs[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt);};
   // This narrow branch uses the original owner's death and the five-year rule.
   // Successor spouses/term-certain exceptions require their own evidence model.
   const deadline=h&&date(h.deathDate)?String(Number(h.deathDate.slice(0,4))+5)+h.deathDate.slice(4):'';
   if(!h||age<60||r.ownQualifiedPrDeductibleAccountReviewed||r.noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed||!date(h.deathDate)||h.deathDate>w.date||!date(deadline)||w.date>deadline||a.opened>h.deathDate||!currentDocument(h.deathDocumentId,h.deathDocumentVersion)||!currentDocument(h.beneficiaryDocumentId,h.beneficiaryDocumentVersion)||!h.namedIndividualBeneficiaryAndQualifiedPrAccountReviewed||!h.originalOwnerDeathNoSurvivingSpouseSuccessorReviewed||!h.fiveYearWindowAndTrusteeComplianceReviewed||!h.noPriorTermCertainAnnuityReviewed||!h.noBeneficiaryOwnAccountElectionReviewed||!h.noConversionRolloverExcessPrepaymentOrOtherSpecialEventReviewed||!h.certifiedTaxBasisNotInheritedMarketValueReviewed){pending.push('IRA-ordinary-inherited-beneficiary-evidence');continue;}
  }else if(r.inheritedOrdinaryReview){pending.push('IRA-ordinary-inherited-mode-review');continue;}
  const gross=money(r.certifiedGross.cents),basis=money(r.certifiedExemptBasis.cents),withheld=money(r.certifiedWithheld.cents);
  const p=r.earlyPenaltyReview,penalty=early&&p?.certifiedPenalty.verified?money(p.certifiedPenalty.cents):0n;
  if(gross===0n||withheld+penalty>gross||gross-withheld-penalty!==money(w.amountCents)||basis>gross){pending.push('IRA-ordinary-withdrawal-gross-basis-withholding');continue;}
  if(withheld>0n){const adjustments=source.ira?.withdrawalAdjustments?.filter(a=>a.id===r.withholdingAdjustmentId)??[],a=adjustments[0];if(!elected&&r.ordinaryWithholdingNotPenaltyOrFinalTaxReviewed!==true||adjustments.length!==1||a.accountId!==w.accountId||a.date!==w.date||a.reversed!==false||a.amountCents!==-r.certifiedWithheld.cents||adjustmentsUsed.has(a.id)){pending.push('IRA-ordinary-withdrawal-withholding-adjustment');continue;}adjustmentsUsed.add(a.id);}
  const treatment=iraInterestTreatment2026(r),eligibleInterest=treatment==='eligible-reviewed',accountTaxable=gross-basis,annualExclusion=bankExclusion.allocations.get(r.id)??0n,taxable=accountTaxable-annualExclusion;
  if(!['none-reviewed','eligible-reviewed'].includes(treatment)||!elected&&!eligibleInterest&&withheld>0n){pending.push('IRA-ordinary-withdrawal-interest-treatment');continue;}
  if(eligibleInterest){const credit=r.interestCreditReview,proof=credit?source.documents.filter(d=>d.id===credit.exclusionDocumentId&&!d.deletedAt):[],d=proof[0];
   if(!credit||annualExclusion>0n&&basis>0n&&credit.accountBasisExcludesAnnualBankExclusionReviewed!==true||!(bankElected?['eligible-bank-interest-preferential-election']:['eligible-bank-interest-ordinary-election','eligible-bank-interest-ordinary-no-withholding']).includes(credit.sourceKind)||!credit.certifiedEligibleTaxableInterest.verified||money(credit.certifiedEligibleTaxableInterest.cents)>accountTaxable||money(credit.certifiedAnnualExclusionAtSource?.cents??0)>money(credit.certifiedEligibleTaxableInterest.cents)||['eligible-bank-interest-ordinary-election','eligible-bank-interest-preferential-election'].includes(credit.sourceKind)&&money(credit.certifiedEligibleTaxableInterest.cents)-money(credit.certifiedAnnualExclusionAtSource?.cents??0)!==withheld*10n||credit.sourceKind==='eligible-bank-interest-ordinary-no-withholding'&&(withheld!==0n||money(credit.certifiedAnnualExclusionAtSource?.cents??0)!==0n)||(bankElected?credit.ordinaryReturnElectionAndCurrentYearInterestReviewed!==false:credit.ordinaryReturnElectionAndCurrentYearInterestReviewed!==true)||credit.noOtherWithholdingCategoriesIncludedReviewed!==true||!credit.certifiedAnnualExclusionAppliedElsewhere.verified||money(credit.certifiedAnnualExclusionAppliedElsewhere.cents)>10000n||credit.otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed!==true||proof.length!==1||d.version!==credit.exclusionDocumentVersion||!['received','corrected'].includes(d.status)||source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)||!credit.exclusionCertificateLineId.trim()){pending.push('IRA-ordinary-withdrawal-interest-credit-source');continue;}
   if(bankElected){const bankPending=verifyIraBankElection2026(source,r,rows,w.date,accountTaxable);if(bankPending.length){pending.push(...bankPending);continue;}}
   const key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id,credit.exclusionCertificateLineId.trim()]);if(exemptionOwners.has(key)&&exemptionOwners.get(key)!==r.taxpayerId){pending.push('IRA-ordinary-withdrawal-interest-exclusion-owner');continue;}exemptionOwners.set(key,r.taxpayerId);
  }

  if(exception&&!verifyIraPenaltyException2026(source,r.penaltyExceptionReview,w.date,r.certifiedGross.cents)){pending.push('IRA-ordinary-withdrawal-penalty-exception-evidence');continue;}
  if(exception){const e=r.penaltyExceptionReview!,kind=e.exceptionKind;
   if(['mortgage-hardship','asume'].includes(kind)&&withheld!==0n){pending.push('IRA-ordinary-withdrawal-direct-payment-withholding');continue;}
   if(['computer','renewable-energy','mortgage-hardship'].includes(kind)){const key=JSON.stringify([r.taxpayerId,kind]);if(singleOwners.has(key)){pending.push('IRA-ordinary-withdrawal-exception-repeated-application');continue;}singleOwners.add(key);}
   if(kind==='asume'){const d=source.documents.find(d=>d.id===e.eligibilityDocumentId)!,key=/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id;if(applications.has(key)){pending.push('IRA-ordinary-withdrawal-exception-repeated-application');continue;}applications.add(key);}
   if(['university','severe-illness','computer','renewable-energy','residence-damage'].includes(kind)){const d=source.documents.find(d=>d.id===(kind==='residence-damage'?e.purposeDocumentId:e.detailDocumentId))!,key=/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id,cost=money(e.certifiedEligiblePurposeCost!.cents),previous=purposeTotals.get(key);if(previous&&previous.cost!==cost){pending.push('IRA-ordinary-withdrawal-exception-purpose-total');continue;}purposeTotals.set(key,{cost,used:(previous?.used??0n)+gross});}
  }

  if(early){
   const proof=p?source.documents.filter(d=>d.id===p.documentId&&!d.deletedAt):[],a=source.ira?.withdrawalAdjustments?.filter(a=>a.id===p?.adjustmentId)??[];
   if(!p||!p.certifiedPenalty.verified||p.noPenaltyExceptionAppliesReviewed!==true||p.penaltyRetainedAndRemittedByTrusteeReviewed!==true||p.notOrdinaryWithholdingCreditReviewed!==true||taxable%10n!==0n||penalty!==taxable/10n||proof.length!==1||proof[0].version!==p.documentVersion||!['received','corrected'].includes(proof[0].status)||source.documents.some(d=>d.supersedesId===p.documentId&&!d.deletedAt)||penalty>0n&&(a.length!==1||a[0].accountId!==w.accountId||a[0].date!==w.date||a[0].reversed!==false||a[0].amountCents!==-p.certifiedPenalty.cents||adjustmentsUsed.has(a[0].id))||penalty===0n&&p.adjustmentId!==''){pending.push('IRA-ordinary-withdrawal-early-penalty-reconciliation');continue;}
   if(penalty>0n)adjustmentsUsed.add(a[0].id);
  }

  if((basis>0n&&(r.distributionBasisAllocationReviewed!==true||!r.certifiedTaxable?.verified))||(r.certifiedTaxable&&(!r.certifiedTaxable.verified||money(r.certifiedTaxable.cents)!==accountTaxable))){pending.push('IRA-ordinary-withdrawal-certified-basis-allocation');continue;}
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),key=JSON.stringify([/^[a-f0-9]{64}$/i.test(docs[0]?.sha256??'')?docs[0].sha256.toLowerCase():r.documentId,r.certificateLineId.trim()]);
  if(docs.length!==1||!['received','corrected'].includes(docs[0].status)||docs[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt)||!r.certificateLineId.trim()||lines.has(key)){pending.push('IRA-ordinary-withdrawal-current-evidence');continue;}
  let movementId:string,version:number;
  if(r.existingIncomeMovementId){
   const matches=source.movements.filter(m=>m.id===r.existingIncomeMovementId&&!m.deletedAt),m=matches[0];
   const reviews=source.entries.filter(e=>e.movementId===m?.id&&e.year===2026&&e.sourceVersion===m?.version&&['received','corrected'].includes(e.status));
   if(matches.length!==1||m.version!==r.existingIncomeMovementVersion||m.kind!=='income'||m.date!==w.date||m.grossCents!==r.certifiedGross.cents||m.withholdingCents!==r.certifiedWithheld.cents||m.amountCents!==w.amountCents||docs[0].movementId!==m.id||reviews.length!==1||reviews[0].classification!=='other_income'||incomes.has(m.id)){pending.push('IRA-ordinary-withdrawal-existing-income-reconciliation');continue;}
   movementId=m.id;version=m.version;
  }else{
   movementId='tax-only:pr-ira-ordinary:'+w.id;version=w.version;
   if(!r.noSeparateIncomeRecordedReviewed||docs[0].movementId!==null||source.movements.some(m=>m.id===movementId)||source.entries.some(e=>e.id===movementId)){pending.push('IRA-ordinary-withdrawal-separate-income-review');continue;}
   additions.push({id:movementId,kind:'income',amountCents:cents(w.amountCents),grossCents:cents(safe(taxable)),withholdingCents:cents(r.certifiedWithheld.cents),date:w.date,version,deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,idempotencyKey:movementId,currency:'USD',description:'Distribución IRA ordinaria · revisión contributiva',categoryId:null,paymentMethod:'bank',taxReview:true,useKind:'personal',createdAt:w.date,updatedAt:w.date});
   entries.push({id:movementId,year:2026,movementId,documentId:r.documentId,classification:'other_income',useKind:'personal',businessBps:null,status:'received',notes:'Vista contributiva; no es un ingreso financiero nuevo.',sourceVersion:version,version:1});
  }
  views.push({...(elected?{preferentialRateBasisPoints:1000 as const}:{}),movementId,movementVersion:version,documentId:r.documentId,documentVersion:r.documentVersion,grossCents:r.certifiedGross.cents,taxableCents:safe(taxable),withheldCents:r.certifiedWithheld.cents});
  assignments.push({movementId,movementVersion:version,activity:'ordinary-retirement'});
  incomeOwners.push({movementId,movementVersion:version,documentId:r.documentId,documentVersion:r.documentVersion,certificateLineId:r.certificateLineId,kind:'ordinary-retirement',ownerId:r.taxpayerId,taxableAgi:{cents:safe(taxable),verified:true},taxYearNatureAndNoPreferentialRateReviewed:!elected});
  incomes.add(movementId);withdrawals.add(w.id);lines.add(key);total+=taxable;exempt+=basis;if(elected){preferentialRetained+=withheld;preferentialPayments.push({documentId:r.documentId,documentVersion:r.documentVersion,amountCents:r.certifiedWithheld.cents});}else retained+=withheld;penalties+=penalty;taxableValues.set(movementId,safe(taxable));if(r.existingIncomeMovementId)exemptValues.set(movementId,basis+annualExclusion);
 }
 // Reconcile original statement gross/withholding before making the tax-only
 // adjustment. A source certificate remains unchanged in the stored dossier.
 const statementValues=new Map<string,number>();
 for(const statement of source.statements.filter(s=>s.year===2026&&['received','corrected'].includes(s.status)&&!source.statements.some(n=>n.year===2026&&['received','corrected'].includes(n.status)&&n.supersedesId===s.id))){
  const links=source.links.filter(l=>l.statementId===statement.id);
  const adjustment=links.reduce((n,l)=>n+(exemptValues.get(l.movementId)??0n),0n);
  if(adjustment===0n)continue;
  let gross=0n,withheld=0n;const linked=new Set<string>();
  for(const l of links){const matches=source.movements.filter(m=>m.id===l.movementId&&!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-')),m=matches[0];if(matches.length!==1||m.version!==l.movementVersion||m.grossCents===null||m.withholdingCents===null||linked.has(l.movementId)){pending.push('IRA-ordinary-withdrawal-statement-reconciliation');continue;}linked.add(l.movementId);gross+=money(m.grossCents);withheld+=money(m.withholdingCents);}
  const docs=source.documents.filter(d=>d.id===statement.documentId&&!d.deletedAt);
  if(statement.grossCents===null||statement.withheldCents===null||gross!==BigInt(statement.grossCents)||withheld!==BigInt(statement.withheldCents)||adjustment>gross||docs.length!==1||docs[0].version!==statement.documentVersion||source.documents.some(d=>d.supersedesId===statement.documentId&&!d.deletedAt)){pending.push('IRA-ordinary-withdrawal-statement-reconciliation');continue;}
  statementValues.set(statement.id,safe(gross-adjustment));
 }
 for(const v of purposeTotals.values())if(v.used>v.cost)pending.push('IRA-ordinary-withdrawal-exception-purpose-total');
 const ok=!pending.length;
 return {ruleVersion:PR_2026_ORDINARY_IRA_WITHDRAWAL_RULES.id,pending:[...new Set(pending)],taxableWithdrawalCents:ok?safe(total):null,exemptBasisCents:ok?safe(exempt):null,withholdingCents:ok?safe(retained):null,preferentialWithholdingCents:ok?safe(preferentialRetained):null,preferentialPayments:ok?preferentialPayments:[],paidEarlyPenaltyCents:ok?safe(penalties):null,usedAdjustmentIds:ok?[...adjustmentsUsed]:[],annualBankInterestExclusionCents:ok?bankExclusion.totalCents:null,assignments:ok?assignments:[],incomeOwners:ok?incomeOwners:[],
 source:ok&&rows.length&&source.ira?{...source,reviewedIraIncomeViews:[...(source.reviewedIraIncomeViews??[]),...views],movements:[...source.movements.map(m=>taxableValues.has(m.id)?{...m,grossCents:cents(taxableValues.get(m.id)!)}:m),...additions],statements:source.statements.map(s=>statementValues.has(s.id)?{...s,grossCents:statementValues.get(s.id)!}:s),entries:[...source.entries,...entries],ira:{...source.ira,withdrawals:source.ira.withdrawals.filter(w=>!withdrawals.has(w.id))}}:source};
}
