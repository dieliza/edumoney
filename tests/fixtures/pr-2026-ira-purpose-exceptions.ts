import {iraExceptionFixture2026} from './pr-2026-ira-penalty-exceptions';
import {fixtureMovement2026} from './pr-2026-pension';
import {doc,k} from './pr-2026-married';
import type {IraPenaltyException2026} from '../../src/modules/planilla/pr-2026-ira-penalty-exceptions';
export function purposeExceptionFixture2026(kind:IraPenaltyException2026['exceptionKind']='computer'){
 const i=iraExceptionFixture2026('university'),r=i.exception;r.exceptionKind=kind;delete r.directDependentUniversityEnrollmentOrAcceptanceReviewed;delete r.itemizedTuitionHousingBooksRequiredEquipmentReviewed;
 if(kind==='computer'){i.ordinary.interestTreatment='none-reviewed';i.ordinary.certifiedGross=k(100000);i.ordinary.certifiedWithheld=k(0);i.source.ira!.withdrawals[0].amountCents=100000;i.source.ira!.withdrawalAdjustments=[];Object.assign(r,{familyRelationship:'consanguinity',relationshipDegree:2,studentAtMostUniversityReviewed:true,lastQualifyingWithdrawalDate:null,certifiedNoOtherQualifyingWithdrawalInLookbackReviewed:true,allInstitutionsLookbackReviewed:true});i.value.working.facts.adjustedGrossIncome=k(1600000);i.value.working.deductions.medical.adjustedGrossIncome=k(1600000);i.value.working.facts.alternativeNet=k(1250000);}
 if(kind==='renewable-energy')Object.assign(r,{principalResidenceUseReviewed:true,renewableEnergyType:'solar',noFossilFuelReviewed:true,lastQualifyingWithdrawalDate:null,certifiedNoOtherQualifyingWithdrawalInLookbackReviewed:true,allInstitutionsLookbackReviewed:true});
 if(kind==='residence-damage'){i.source.documents.push(doc('repair'));Object.assign(r,{principalResidenceUseReviewed:true,damageEventDate:'2025-12-01',officialFireOrCivilDefenseCauseReviewed:true,designatedAgencyLossCertificationReviewed:true,purposeDocumentId:'repair',purposeDocumentVersion:1});}
 if(kind==='mortgage-hardship'||kind==='asume'){i.ordinary.interestTreatment='none-reviewed';
  i.ordinary.certifiedWithheld=k(0);i.source.ira!.withdrawals[0].amountCents=500000;i.source.ira!.withdrawalAdjustments=[];const m=fixtureMovement2026('direct-payment',500000,0,'expense');m.date='2026-01-01';m.taxReview=false;i.source.movements.push(m);i.source.documents.find(d=>d.id==='detail')!.movementId=m.id;i.source.documents.push(doc('balance'),doc('hardship'));
  Object.assign(r,{paymentMovementId:m.id,paymentMovementVersion:1,directInstitutionPaymentToRequiredRecipientReviewed:true,balanceDocumentId:'balance',balanceDocumentVersion:1});
  if(kind==='asume')Object.assign(r,{certifiedAccountBalanceBeforeWithdrawal:k(1000000),accountBalanceAndDistributionSameAccountReviewed:true,supportDebtMonths:6,certifiedSupportDebt:k(500000),asumeDebtCertificationReviewed:true});
  else Object.assign(r,{certifiedInstitutionBalanceBeforeWithdrawal:k(1000000),principalResidenceUseReviewed:true,hardshipEvidenceDocumentId:'hardship',hardshipEvidenceDocumentVersion:1,hardshipReason:'unemployment',employmentOrIncomeReductionEvidenceReviewed:true,lenderImminentForeclosureOrDefaultReviewed:true,lenderBalanceMonthlyPaymentAndArrearsReviewed:true,laborDepartmentAndLayoffOrIncomeAffidavitAndSupportReviewed:true,singleInstitutionAllAccountsAndNoOtherApplicationsReviewed:true,refinancing:false});
 }
 return i;
}
