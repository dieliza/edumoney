import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money} from './pr-2026-exact';
export const PR_2026_IRA_PENALTY_EXCEPTIONS={id:'PR-2026-IRA-penalty-exceptions.1',section:'1081.02(g)(2)(A),(B),(C),(F)',regulation:'https://hacienda.pr.gov/sites/default/files/8299.pdf',articles:'1081.02(g)-2(a)(1),(2),(3),(4),(8),(c)'} as const;
export type IraPenaltyAffidavit2026={documentId:string;documentVersion:number;date:string;notarizedAndSubmittedToTrusteeAtRequestReviewed:boolean};
export type IraPenaltyException2026={exceptionKind:'disability'|'unemployment'|'university'|'severe-illness';affidavit:IraPenaltyAffidavit2026;eligibilityDocumentId:string;eligibilityDocumentVersion:number;detailDocumentId?:string;detailDocumentVersion?:number;requiredEvidenceSubmittedToTrusteeAtRequestReviewed:boolean;ordinaryIncomeStillTaxableReviewed:boolean;
 disabilityAuthority?:'state-insurance-fund'|'veterans-administration'|'social-security'|'statutory-retirement-system';medicallyUnableSubstantialGainfulActivityReviewed?:boolean;longIndefiniteDurationOrDeathReviewed?:boolean;
 laborDepartmentCertificationReviewed?:boolean;layoffOrEquivalentEvidenceReviewed?:boolean;unemployedAndWithdrawalNecessaryReviewed?:boolean;
 directDependentUniversityEnrollmentOrAcceptanceReviewed?:boolean;itemizedTuitionHousingBooksRequiredEquipmentReviewed?:boolean;fullGrossAppliedToEligiblePurposeReviewed?:boolean;certifiedEligiblePurposeCost?:ConfirmedMoney;
 familyRelationship?:'consanguinity'|'affinity';relationshipDegree?:number;physicianPrognosisDeathOrPermanentDisabilityReviewed?:boolean;notarizedKinshipAndMedicalUseReviewed?:boolean;
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function proof(source:TaxSnapshot,id:string,version:number){const matches=source.documents.filter(d=>d.id===id&&!d.deletedAt);return matches.length===1&&matches[0].version===version&&['received','corrected'].includes(matches[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt)?matches[0]:null;}
export function verifyIraPenaltyAffidavit2026(source:TaxSnapshot,a:IraPenaltyAffidavit2026|undefined,withdrawalDate:string){return !!a&&validDate(a.date)&&validDate(withdrawalDate)&&a.date<=withdrawalDate&&a.notarizedAndSubmittedToTrusteeAtRequestReviewed===true&&!!proof(source,a.documentId,a.documentVersion);}
/** Only the penalty is waived. Ordinary taxable income and withholding remain
 * separate. Evidence is kept in the existing encrypted dossier; no financial write.
 * No historical disaster/event module or federal exception is inferred.
 */
export function verifyIraPenaltyException2026(source:TaxSnapshot,r:IraPenaltyException2026|undefined,withdrawalDate:string,grossCents:number){
 if(!r||source.year!==2026||!withdrawalDate.startsWith('2026-')||!validDate(withdrawalDate)||!verifyIraPenaltyAffidavit2026(source,r.affidavit,withdrawalDate)||r.requiredEvidenceSubmittedToTrusteeAtRequestReviewed!==true||r.ordinaryIncomeStillTaxableReviewed!==true)return false;
 const eligibility=proof(source,r.eligibilityDocumentId,r.eligibilityDocumentVersion),affidavit=proof(source,r.affidavit.documentId,r.affidavit.documentVersion);
 if(!eligibility||!affidavit||eligibility.id===affidavit.id||/^[a-f0-9]{64}$/i.test(eligibility.sha256)&&eligibility.sha256.toLowerCase()===affidavit.sha256.toLowerCase())return false;
 if(r.exceptionKind==='disability')return ['state-insurance-fund','veterans-administration','social-security','statutory-retirement-system'].includes(r.disabilityAuthority??'')&&r.medicallyUnableSubstantialGainfulActivityReviewed===true&&r.longIndefiniteDurationOrDeathReviewed===true;
 const detail=proof(source,r.detailDocumentId??'',r.detailDocumentVersion??0);
 if(!detail||[eligibility.id,affidavit.id].includes(detail.id)||/^[a-f0-9]{64}$/i.test(detail.sha256)&&[eligibility.sha256.toLowerCase(),affidavit.sha256.toLowerCase()].includes(detail.sha256.toLowerCase()))return false;
 if(r.exceptionKind==='unemployment')return r.laborDepartmentCertificationReviewed===true&&r.layoffOrEquivalentEvidenceReviewed===true&&r.unemployedAndWithdrawalNecessaryReviewed===true;
 if(!r.certifiedEligiblePurposeCost?.verified||money(r.certifiedEligiblePurposeCost.cents)<money(grossCents)||r.fullGrossAppliedToEligiblePurposeReviewed!==true)return false;
 if(r.exceptionKind==='university')return r.directDependentUniversityEnrollmentOrAcceptanceReviewed===true&&r.itemizedTuitionHousingBooksRequiredEquipmentReviewed===true;
 if(r.exceptionKind==='severe-illness')return ((r.familyRelationship==='consanguinity'&&Number.isInteger(r.relationshipDegree)&&(r.relationshipDegree??0)>=1&&(r.relationshipDegree??0)<=4)||(r.familyRelationship==='affinity'&&Number.isInteger(r.relationshipDegree)&&(r.relationshipDegree??0)>=1&&(r.relationshipDegree??0)<=2))&&r.physicianPrognosisDeathOrPermanentDisabilityReviewed===true&&r.notarizedKinshipAndMedicalUseReviewed===true;
 return false;
}
