import {residenceConstructionLineTemplate2026} from './pr-2026-residence-construction-cost';
import type {Closure} from './engine';
import type {TaxSnapshot} from '../tax/types';
import type {ReviewedCase2026} from './pr-2026-reviewed-case';
export const unconfirmedMoney=()=>({cents:0,verified:false});
const zero=()=>({cents:0,verified:true});
export const taxPeople2026=['a','b'] as const;
/** Blank facts remain unknown. Templates contain no tax limits or invented balances. */
export function emptyReviewedCase2026(source:TaxSnapshot,c:Closure):ReviewedCase2026{
 const full=c.answers.noDependents==='yes'?0:null;
 return {schemaVersion:1,working:{assignments:[],deductions:{exemptions:{status:'individual',fullDependents:full,sharedDependents:full,qualifyingVeterans:null,eligibilityReviewed:false},medical:{adjustedGrossIncome:unconfirmedMoney(),unreimbursedEligibleExpenses:unconfirmedMoney()},ira:{taxpayers:[],contributions:[]}},facts:{fullYearPrResident:c.answers.fullYearPR==='yes'?true:c.answers.fullYearPR==='no'?false:null,scopeReviewed:false,grossBasisMatchesLedger:false,adjustedGrossIncome:unconfirmedMoney(),otherAllowedPersonalDeductions:unconfirmedMoney(),onlySalaryOrQualifyingPension:null,alternativeNet:null,regularForeignCredit:null,alternativeForeignCredit:null}}};
}
export function businessTemplate2026(id:string,activity:'K'|'M'|'N'='M'){
 return {id,activity,...activity==='N'?{rentalReview:rentalReviewTemplate2026()}:{},inventory:activity==='K'?{year:2026,businessId:id,industry:'reseller' as const,method:'FIFO' as const,methodConsistencyReviewed:false,ownershipAndCountReviewed:false,noConsignmentOrWriteDowns:false,opening:unconfirmedMoney(),closing:unconfirmedMoney(),purchases:unconfirmedMoney(),purchaseReturns:unconfirmedMoney(),purchaseDiscounts:unconfirmedMoney(),freightIn:unconfirmedMoney(),insuranceIn:unconfirmedMoney(),importDuties:unconfirmedMoney(),ivuOnPurchases:unconfirmedMoney()}:null,assets:[]};
}
export function marriedTemplate2026(mode:'optional-joint'|'separate'):NonNullable<ReviewedCase2026['married']>{return {year:2026,mode,filers:['a','b'],livingTogetherAtYearEndAndElectionReviewed:false,ordinaryFullYearPrScopeAndCompleteIncomeReviewed:false,incomes:[],studentInterestOwners:[],people:['a','b'].map(filerId=>({filerId,qualifyingVeteran:false,eligibilityReviewed:false,alternativeNet:null,alternativeForeignCredit:null}))};}
export function optionalWorkingTemplate2026(key:string,status:'individual'|'joint'){
 const filers=status==='joint'?['a','b']:['a'];
 switch(key){
  case 'businessAdjustments':return {completeOrdinarySourcesReviewed:false,principalId:'',businesses:[]};
  case 'marriedBusinesses':return {year:2026,filers:['a','b'],completeSoleOwnerSourcesAndNoSpecialAllocationReviewed:false,people:['a','b'].map(filerId=>({filerId,adjustments:{completeOrdinarySourcesReviewed:false,principalId:'',businesses:[]}})),movements:[]};
  case 'pensions':return {year:2026,completeReceiptsReviewed:false,ordinaryNonMilitaryScopeReviewed:false,persons:filers.map(id=>({id,birthDate:'',participantOnlyReviewed:false})),receipts:[]};
  case 'personalScheduleA':return {year:2026,filingStatus:status,completeSupportedClaimsReviewed:false,filerBirthDates:filers.map(()=>''),incomeYears:[2023,2024,2025,2026].map(year=>({year,agi:unconfirmedMoney(),excludedIncome:unconfirmedMoney(),exemptIncome:unconfirmedMoney(),minorChildSupport:unconfirmedMoney()})),claims:[]};
  case 'educationReview':return {year:2026,filingStatus:status,filers,completeBeneficiaryAccountsAndRegistrationOrderReviewed:false,beneficiaries:[],accounts:[],events:[]};
  case 'studentPrincipalReview':return {year:2026,filingStatus:status,completeHistoryAndPaymentsReviewed:false,filers:filers.map(id=>({id,citizenPrResidentGraduateAndPSLFResponseReviewed:false,priorYearsUsed:[]})),payments:[]};
  case 'casualtyReview':return {year:2026,filingStatus:status,ordinaryScopeAndValuationReviewed:false,claims:[]};
  default:return undefined;
 }
}
export function arrayRowTemplate2026(path:string,id:string){
 if(path.endsWith('.constructionReview.costs'))return residenceConstructionLineTemplate2026(id);
 if(path==='capitalShort.carryoverReview.carryoverOrigins')return {id,ownerId:'',originYear:2025,documentId:'',documentVersion:0,certificateLineId:'',unusedAtStart2026:unconfirmedMoney(),ordinaryListedSecuritiesSevenYearRuleReviewed:false,filed2025ReturnAndCompleteInterveningUseReviewed:false,sameIndividualTaxpayerAndPrRuleReviewed:false,sameOrdinaryJointBalanceAndSpousesReviewed:false,noOtherClaimOrSpecialRegimeReviewed:false};
 if(path==='capitalShort.trades')return {id,capitalAssetKind:'listed-security',ownerId:'',assetRef:'',taxTreatment:'short-term',acquiredOn:'',soldOn:'',documentId:'',documentVersion:0,certificateLineId:'',grossProceeds:unconfirmedMoney(),adjustedBasis:unconfirmedMoney(),sellingExpenses:unconfirmedMoney(),certifiedWithheld:unconfirmedMoney(),ownershipAndMaritalPropertyReviewed:false,brokerDatesAdjustedBasisGrossAndFeesReviewed:false,noGiftInheritanceReorgOptionShortSaleRelatedPartyOrDecreeReviewed:false,existingIncomeBasis:'pending',existingIncomeMovementId:null,existingIncomeMovementVersion:0,noSeparateGainIncomeRecordedReviewed:false};
 if(path.startsWith('salaryBasisReview')&&path.endsWith('groups'))return {id,taxpayerId:'',statementId:'',statementVersion:0,documentId:'',documentVersion:0,ledgerBasis:'already-taxable',statementGrossBasis:'taxable-box11',taxYearBox11AndPayrollExclusionsReviewed:false,excludedPayrollNotDeductedAgainReviewed:false,box11TaxableSalary:unconfirmedMoney(),payrollExclusions:unconfirmedMoney(),movements:[]};
 if(path.startsWith('salaryBasisReview')&&path.endsWith('movements'))return {movementId:'',movementVersion:0,taxableSalary:unconfirmedMoney()};
 if(path.endsWith('priorLosses'))return {id,year:2026,businessId:'',scopeReviewed:false,kind:'principal',originYear:-1,original:unconfirmedMoney(),previouslyUsed:unconfirmedMoney(),adjustments:unconfirmedMoney(),incomeBusinessId:'',documentId:'',documentVersion:0,certificateLineId:'',interveningYearsAndAdjustmentsReviewed:false,ordinaryNoSpecialReliefReviewed:false};
 if(path.endsWith('paymentReferences'))return {movementId:'',movementVersion:0};
 if(path.endsWith('businesses'))return businessTemplate2026(id);
 if(path.endsWith('iraHomeDeferrals'))return {id,deferralOrigin:'current-year-withdrawal',birthDate:'',penaltyAffidavit:iraPenaltyAffidavitTemplate2026(),purpose:'purchase',certifiedTaxable:unconfirmedMoney(),distributionBasisAllocationReviewed:false,noConversionInheritanceOrOtherSpecialEventReviewed:false,taxpayerId:'',propertyRef:'',withdrawalId:'',withdrawalVersion:0,documentId:'',documentVersion:0,certificateLineId:'',deedDocumentId:'',deedDocumentVersion:0,purchaseOptionDocumentId:'',purchaseOptionDocumentVersion:0,paidDate:'',certifiedGross:unconfirmedMoney(),certifiedExemptBasis:unconfirmedMoney(),certifiedWithheld:unconfirmedMoney(),certifiedHomeUse:unconfirmedMoney(),certifiedDeedIraTotal:unconfirmedMoney(),ownQualifiedPrDeductibleAccountReviewed:false,noPriorOwnedPrincipalResidenceReviewed:false,certifiedToTrusteeBeforeDistributionReviewed:false,principalResidencePurchaseReviewed:false,residenceLocatedInPrReviewed:false,optionContractSubmittedToTrusteeReviewed:false,deedPricePortionAndIraAccountReferenceReviewed:false,fullProceedsUsedAndNoOtherIncomeRecordedReviewed:false,zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed:false,noDispositionThroughTaxYearEndReviewed:false};
 if(path.endsWith('ordinaryIraWithdrawals'))return {id,interestTreatment:'pending',withdrawalAgeMode:'age60-or-older',interestCreditReview:iraOrdinaryInterestCreditTemplate2026(),withholdingAdjustmentId:'',ordinaryWithholdingNotPenaltyOrFinalTaxReviewed:false,taxpayerId:'',withdrawalId:'',withdrawalVersion:0,birthDate:'',documentId:'',documentVersion:0,certificateLineId:'',existingIncomeMovementId:null,existingIncomeMovementVersion:0,certifiedGross:unconfirmedMoney(),certifiedWithheld:unconfirmedMoney(),certifiedExemptBasis:unconfirmedMoney(),certifiedTaxable:unconfirmedMoney(),distributionBasisAllocationReviewed:false,ownQualifiedPrDeductibleAccountReviewed:false,ordinaryRateWithoutPreferentialElectionReviewed:false,noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed:false,institutionGrossBasisDatesAndBirthReviewed:false,noSeparateIncomeRecordedReviewed:false};
 if(path.endsWith('qualifiedIraWithdrawals'))return {id,mode:'own-age60',taxpayerId:'',withdrawalId:'',withdrawalVersion:0,birthDate:'',documentId:'',documentVersion:0,certificateLineId:'',certifiedGross:unconfirmedMoney(),certifiedWithheld:unconfirmedMoney(),ownQualifiedPrNondeductibleAccountReviewed:false,notExcessContributionReturnOrRelatedEarningsReviewed:false,noConversionInheritanceOrSpecialPurposeReviewed:false,institutionGrossDatesAndBirthReviewed:false};
 if(path.endsWith('iraRollovers'))return {id,mode:'indirect',birthDate:'',birthAndDisbursementReviewed:false,institutionNamedDisbursementReviewed:false,taxpayerId:'',withdrawalId:'',withdrawalVersion:0,contributionId:'',contributionVersion:0,documentId:'',documentVersion:0,certificateLineId:'',sameOwnerQualifiedPrAccountsReviewed:false,completeGrossCashNoWithholdingOrSpecialEventReviewed:false,noOtherRolloverInPriorYearReviewed:false};
 if(path.endsWith('assets'))return {acquisitionMovementId:null,ledgerAcquisition:unconfirmedMoney(),facts:{id,businessId:'',year:2026,classification:'unknown',method:'straight-line',acquiredOn:'',placedInServiceOn:'',disposedOn:null,basis:unconfirmedMoney(),priorBusinessDepreciation:unconfirmedMoney(),priorThroughYear:2025,businessUseBps:10000,stableBusinessUseReviewed:false,basisAndClassificationReviewed:false,ordinaryIndividualScopeReviewed:false,noSpecialDecreeOrRelatedParty:false,electionReviewed:false,grossIncome:unconfirmedMoney(),turnover:unconfirmedMoney(),computerNewAndInstalledInYear:false}};
 if(path.endsWith('incomes'))return {movementId:'',movementVersion:0,documentId:'',documentVersion:0,certificateLineId:id,kind:'salary',ownerId:null,taxableAgi:unconfirmedMoney(),taxYearNatureAndNoPreferentialRateReviewed:false};
 if(path.endsWith('movements'))return {movementId:'',movementVersion:0,businessId:'',filerId:'',ownershipReviewed:false};
 if(path.endsWith('receipts'))return {movementId:'',movementVersion:0,personId:'',payerId:id,source:'unverified',form:'unknown',separationFromEmploymentReviewed:false,eligibilityReviewed:false,taxFreeCostRecovery:unconfirmedMoney()};
 if(path.endsWith('taxpayers'))return {id:'',age:-1,eligible:null,eligibleEarnedIncome:unconfirmedMoney()};
 if(path.endsWith('contributions'))return {id,taxpayerId:'',year:2026,cents:0,verified:false,kind:'contribution',accountType:'pr_deductible'};
 if(path.endsWith('allocation'))return {taxpayerId:'',deduction:unconfirmedMoney()};
 if(path.endsWith('plans'))return {id,kind:'pr-only',documentId:'',documentVersion:0,certificateLineId:id,taxYearQualificationAndOwnerReviewed:false,employerAndAfterTaxExcludedReviewed:false,baseDeferrals:unconfirmedMoney(),catchUp:unconfirmedMoney(),certifiedEmployeeDeferrals:unconfirmedMoney()};
 if(path.endsWith('credits'))return {id,year:2026,evidenceId:'',documentVersion:0,amount:unconfirmedMoney(),kind:'nonrefundable',program:'other-reviewed',eligibilityAndLimitReviewed:false};
 if(path.endsWith('payments')&&!path.includes('studentPrincipal'))return {id,year:2026,evidenceId:'',documentVersion:0,amount:unconfirmedMoney(),kind:'withholding',appliedToThisYearReviewed:false};
 if(path.endsWith('payments'))return {id,filerId:'',movementId:'',movementVersion:0,documentId:'',documentVersion:0,principal:unconfirmedMoney(),degree:'bachelor',monthlyEligibleFederalLoanAndFullTimePrEmployerAtPaymentReviewed:false};
 if(path.includes('casualty')&&path.endsWith('claims'))return {id,kind:'principal-residence',originYear:2026,allocationOrder:0,documentId:'',documentVersion:0,valuationLineId:id,originalUninsuredEligibleLoss:unconfirmedMoney(),previouslyUsed:unconfirmedMoney(),valuationExclusionsAndFinalCompensationReviewed:false,primaryResidenceAtEventReviewed:false,governorDesignationAndTimelyApprovedAssistanceReviewed:false,officialDesignationUrl:null};
 if(path.endsWith('claims'))return {id,movementId:'',movementVersion:0,documentId:'',documentVersion:0,amount:unconfirmedMoney(),taxYear2026Reviewed:false,notClaimedElsewhereReviewed:false,kind:'mortgage-interest',property:{id,role:'principal',locatedInPr:false,personalUseDays:0,marketRentalDays:0},ordinaryBorrowerSecurityAndUseReviewed:false,noPointsOrSpecialLoanReviewed:false};
 if(path.endsWith('beneficiaries'))return {id,birthDate:'',relations:[]};
 if(path.endsWith('relations'))return {filerId:'',kind:'unverified',degree:0,verified:false};
 if(path.endsWith('accounts'))return {id,beneficiaryId:'',kind:'other',qualificationReviewed:false};
 if(path.endsWith('events'))return {id,accountId:'',registrationOrder:0,kind:'cash-contribution',owner:'filer',filerId:'',movementId:null,movementVersion:null,documentId:'',documentVersion:0,certificateLineId:id,amount:unconfirmedMoney(),eligibleCashBeforeAnnualLimit:unconfirmedMoney(),institutionCertificationAndTaxYearReviewed:false,personalCashNotAlreadyDeductedReviewed:false};
 if(path.endsWith('studentInterestOwners'))return {claimId:'',filerId:'',ownershipReviewed:false};
 if(path.endsWith('priorYearsUsed'))return 2025;
 if(path.endsWith('filerBirthDates'))return '';
 return undefined;
}
export function zeroForeignCredits2026(value:ReviewedCase2026):ReviewedCase2026{return {...value,working:{...value.working,facts:{...value.working.facts,regularForeignCredit:zero(),alternativeForeignCredit:zero()}}};}

export const rentalReviewTemplate2026=()=>({ordinaryTaxableRentalReviewed:false,noPersonalTransientUseOrSpecialExemptionReviewed:false,leasesAndExpenseAllocationReviewed:false});
export const propertyReviewTemplate2026=()=>({classificationTaxableUseAndLandExclusionReviewed:false,noPersonalUseConversionOrSpecialRegimeReviewed:false});
export const automobileReviewTemplate2026=()=>({documentId:'',documentVersion:0,certificateLineId:'',ordinaryOwnedPassengerCarNoLeaseSellerOrSpecialRegimeReviewed:false,limitedBasisAndAnnualScheduleReviewed:false,priorAllowedDepreciationAndStableUseReviewed:false,annualBeforeUseAndAnnualCap:unconfirmedMoney()});

export const pensionCostTemplate2026=()=>({documentId:'',documentVersion:0,certificateLineId:'',originalAfterTaxCost:unconfirmedMoney(),unrecoveredCostAtStart:unconfirmedMoney(),monthsReceived:0,oneOrdinaryPensionAndCompletePaymentsReviewed:false,statutoryRecoveryNoSpecialPlanOrderReviewed:false,priorRecoveryExemptionsAndTaxYearReviewed:false});

export function iraHomeDispositionTemplate2026(){return {propertyGainTreatment:'external-zero-review' as const,date:'',documentId:'',documentVersion:0,propertyTaxDocumentId:'',propertyTaxDocumentVersion:0,ordinaryIncomeRegardlessOfPropertyGainReviewed:false,propertyGainOrLossAndExemptionReviewed:false,certifiedTaxablePropertyGain:unconfirmedMoney(),noSeparateDeferredIncomeRecordedReviewed:false};}

export function iraEarlyPenaltyTemplate2026(){return {documentId:'',documentVersion:0,adjustmentId:'',certifiedPenalty:unconfirmedMoney(),noPenaltyExceptionAppliesReviewed:false,penaltyRetainedAndRemittedByTrusteeReviewed:false,notOrdinaryWithholdingCreditReviewed:false};}

export function iraPenaltyAffidavitTemplate2026(){return {documentId:'',documentVersion:0,date:'',notarizedAndSubmittedToTrusteeAtRequestReviewed:false};}
export function iraPenaltyExceptionTemplate2026(exceptionKind='disability'){
 const base={exceptionKind,affidavit:iraPenaltyAffidavitTemplate2026(),eligibilityDocumentId:'',eligibilityDocumentVersion:0,requiredEvidenceSubmittedToTrusteeAtRequestReviewed:false,ordinaryIncomeStillTaxableReviewed:false};
 if(exceptionKind==='disability')return {...base,disabilityAuthority:'unverified',medicallyUnableSubstantialGainfulActivityReviewed:false,longIndefiniteDurationOrDeathReviewed:false};
 const detailed={...base,detailDocumentId:'',detailDocumentVersion:0};
 if(exceptionKind==='unemployment')return {...detailed,laborDepartmentCertificationReviewed:false,layoffOrEquivalentEvidenceReviewed:false,unemployedAndWithdrawalNecessaryReviewed:false};
 if(exceptionKind==='mortgage-hardship'||exceptionKind==='asume'){
  const direct={...detailed,paymentMovementId:'',paymentMovementVersion:0,directInstitutionPaymentToRequiredRecipientReviewed:false,balanceDocumentId:'',balanceDocumentVersion:0};
  return exceptionKind==='asume'?{...direct,certifiedAccountBalanceBeforeWithdrawal:unconfirmedMoney(),accountBalanceAndDistributionSameAccountReviewed:false,supportDebtMonths:-1,certifiedSupportDebt:unconfirmedMoney(),asumeDebtCertificationReviewed:false}:{...direct,certifiedInstitutionBalanceBeforeWithdrawal:unconfirmedMoney(),principalResidenceUseReviewed:false,hardshipEvidenceDocumentId:'',hardshipEvidenceDocumentVersion:0,hardshipReason:'unverified',employmentOrIncomeReductionEvidenceReviewed:false,lenderImminentForeclosureOrDefaultReviewed:false,lenderBalanceMonthlyPaymentAndArrearsReviewed:false,laborDepartmentAndLayoffOrIncomeAffidavitAndSupportReviewed:false,singleInstitutionAllAccountsAndNoOtherApplicationsReviewed:false,refinancing:false,refinancingDocumentId:'',refinancingDocumentVersion:0};
 }
 const purpose={...detailed,certifiedEligiblePurposeCost:unconfirmedMoney(),fullGrossAppliedToEligiblePurposeReviewed:false};
 if(exceptionKind==='computer'||exceptionKind==='renewable-energy'){
  const lookback={...purpose,lastQualifyingWithdrawalDate:null,certifiedNoOtherQualifyingWithdrawalInLookbackReviewed:false,allInstitutionsLookbackReviewed:false};
  return exceptionKind==='computer'?{...lookback,familyRelationship:'consanguinity',relationshipDegree:-1,studentAtMostUniversityReviewed:false}:{...lookback,principalResidenceUseReviewed:false,renewableEnergyType:'unverified',noFossilFuelReviewed:false};
 }
 if(exceptionKind==='residence-damage')return {...purpose,principalResidenceUseReviewed:false,damageEventDate:'',officialFireOrCivilDefenseCauseReviewed:false,designatedAgencyLossCertificationReviewed:false,purposeDocumentId:'',purposeDocumentVersion:0};

 return exceptionKind==='university'?{...purpose,directDependentUniversityEnrollmentOrAcceptanceReviewed:false,itemizedTuitionHousingBooksRequiredEquipmentReviewed:false}:{...purpose,familyRelationship:'unverified',relationshipDegree:-1,physicianPrognosisDeathOrPermanentDisabilityReviewed:false,notarizedKinshipAndMedicalUseReviewed:false};
}

export function iraOrdinaryInterestCreditTemplate2026(){return {sourceKind:'other-pending',certifiedEligibleTaxableInterest:unconfirmedMoney(),certifiedAnnualExclusionAtSource:unconfirmedMoney(),annualExclusionAllocation:unconfirmedMoney(),accountBasisExcludesAnnualBankExclusionReviewed:false,ordinaryReturnElectionAndCurrentYearInterestReviewed:false,noOtherWithholdingCategoriesIncludedReviewed:false,exclusionDocumentId:'',exclusionDocumentVersion:0,exclusionCertificateLineId:'',certifiedAnnualExclusionAppliedElsewhere:unconfirmedMoney(),otherAccountSameOwnerAllBanksAndNoDoubleExclusionReviewed:false};}

export function capitalShortTemplate2026(){return {year:2026 as const,ordinaryInvestmentAssetsOutsideRetirementAndBusinessReviewed:false,currentYearLossNettingReviewed:false,lossEligibilityAndNoWashSalesOrCarryoversReviewed:false,completeAllDispositionsNoLossesCarryoversOrOtherCapitalCasesReviewed:false,listedInvestmentsOutsideRetirementAndBusinessReviewed:false,fullYearPrIndividualCashSalesUsdReviewed:false,trades:[]};}
