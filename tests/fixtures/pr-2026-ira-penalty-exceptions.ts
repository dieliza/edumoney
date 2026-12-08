import {iraWithholdingFixture2026} from './pr-2026-ira-withholding';
import {doc,k} from './pr-2026-married';
import type {IraPenaltyException2026} from '../../src/modules/planilla/pr-2026-ira-penalty-exceptions';
export function iraExceptionFixture2026(kind:IraPenaltyException2026['exceptionKind']='disability'){
 const i=iraWithholdingFixture2026();i.ordinary.birthDate='1980-01-01';i.ordinary.withdrawalAgeMode='early-documented-exception';i.source.documents.push(doc('affidavit'),doc('eligibility'),doc('detail'));
 const r:IraPenaltyException2026={exceptionKind:kind,affidavit:{documentId:'affidavit',documentVersion:1,date:'2026-01-01',notarizedAndSubmittedToTrusteeAtRequestReviewed:true},eligibilityDocumentId:'eligibility',eligibilityDocumentVersion:1,detailDocumentId:'detail',detailDocumentVersion:1,requiredEvidenceSubmittedToTrusteeAtRequestReviewed:true,ordinaryIncomeStillTaxableReviewed:true};
 if(kind==='disability')Object.assign(r,{disabilityAuthority:'state-insurance-fund',medicallyUnableSubstantialGainfulActivityReviewed:true,longIndefiniteDurationOrDeathReviewed:true});
 if(kind==='unemployment')Object.assign(r,{laborDepartmentCertificationReviewed:true,layoffOrEquivalentEvidenceReviewed:true,unemployedAndWithdrawalNecessaryReviewed:true});
 if(kind==='university')Object.assign(r,{directDependentUniversityEnrollmentOrAcceptanceReviewed:true,itemizedTuitionHousingBooksRequiredEquipmentReviewed:true,fullGrossAppliedToEligiblePurposeReviewed:true,certifiedEligiblePurposeCost:k(500000)});
 if(kind==='severe-illness')Object.assign(r,{familyRelationship:'consanguinity',relationshipDegree:4,physicianPrognosisDeathOrPermanentDisabilityReviewed:true,notarizedKinshipAndMedicalUseReviewed:true,fullGrossAppliedToEligiblePurposeReviewed:true,certifiedEligiblePurposeCost:k(500000)});
 i.ordinary.penaltyExceptionReview=r;return {...i,exception:r};
}
