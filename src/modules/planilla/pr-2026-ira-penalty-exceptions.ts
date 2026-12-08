import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money} from './pr-2026-exact';
export const PR_2026_IRA_PENALTY_EXCEPTIONS={id:'PR-2026-IRA-penalty-exceptions.2',section:'1081.02(g)(2)(A)–(H)',regulation:'https://hacienda.pr.gov/sites/default/files/8299.pdf',articles:'1081.02(g)-2(a)(1)–(8),(c)'} as const;
export type IraPenaltyAffidavit2026={documentId:string;documentVersion:number;date:string;notarizedAndSubmittedToTrusteeAtRequestReviewed:boolean};
export type IraPenaltyException2026={exceptionKind:'disability'|'unemployment'|'university'|'severe-illness'|'computer'|'renewable-energy'|'residence-damage'|'mortgage-hardship'|'asume';affidavit:IraPenaltyAffidavit2026;eligibilityDocumentId:string;eligibilityDocumentVersion:number;detailDocumentId?:string;detailDocumentVersion?:number;requiredEvidenceSubmittedToTrusteeAtRequestReviewed:boolean;ordinaryIncomeStillTaxableReviewed:boolean;
 disabilityAuthority?:'state-insurance-fund'|'veterans-administration'|'social-security'|'statutory-retirement-system';medicallyUnableSubstantialGainfulActivityReviewed?:boolean;longIndefiniteDurationOrDeathReviewed?:boolean;
 laborDepartmentCertificationReviewed?:boolean;layoffOrEquivalentEvidenceReviewed?:boolean;unemployedAndWithdrawalNecessaryReviewed?:boolean;
 directDependentUniversityEnrollmentOrAcceptanceReviewed?:boolean;itemizedTuitionHousingBooksRequiredEquipmentReviewed?:boolean;fullGrossAppliedToEligiblePurposeReviewed?:boolean;certifiedEligiblePurposeCost?:ConfirmedMoney;
 studentAtMostUniversityReviewed?:boolean;certifiedNoOtherQualifyingWithdrawalInLookbackReviewed?:boolean;lastQualifyingWithdrawalDate?:string|null;allInstitutionsLookbackReviewed?:boolean;principalResidenceUseReviewed?:boolean;renewableEnergyType?:'solar'|'wind'|'geothermal'|'ocean-thermal'|'hydro'|'renewable-fuels';noFossilFuelReviewed?:boolean;
 damageEventDate?:string;officialFireOrCivilDefenseCauseReviewed?:boolean;designatedAgencyLossCertificationReviewed?:boolean;purposeDocumentId?:string;purposeDocumentVersion?:number;
 paymentMovementId?:string;paymentMovementVersion?:number;directInstitutionPaymentToRequiredRecipientReviewed?:boolean;balanceDocumentId?:string;balanceDocumentVersion?:number;certifiedInstitutionBalanceBeforeWithdrawal?:ConfirmedMoney;certifiedAccountBalanceBeforeWithdrawal?:ConfirmedMoney;accountBalanceAndDistributionSameAccountReviewed?:boolean;
 hardshipEvidenceDocumentId?:string;hardshipEvidenceDocumentVersion?:number;hardshipReason?:'unemployment'|'substantial-income-reduction';employmentOrIncomeReductionEvidenceReviewed?:boolean;lenderImminentForeclosureOrDefaultReviewed?:boolean;lenderBalanceMonthlyPaymentAndArrearsReviewed?:boolean;laborDepartmentAndLayoffOrIncomeAffidavitAndSupportReviewed?:boolean;singleInstitutionAllAccountsAndNoOtherApplicationsReviewed?:boolean;refinancing?:boolean;refinancingDocumentId?:string;refinancingDocumentVersion?:number;
 supportDebtMonths?:number;certifiedSupportDebt?:ConfirmedMoney;asumeDebtCertificationReviewed?:boolean;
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
 if(r.exceptionKind==='mortgage-hardship'||r.exceptionKind==='asume'){
  const movements=source.movements.filter(m=>m.id===r.paymentMovementId&&!m.deletedAt),m=movements[0],balanceProof=proof(source,r.balanceDocumentId??'',r.balanceDocumentVersion??0);
  if(!m||movements.length!==1||m.version!==r.paymentMovementVersion||m.kind!=='expense'||m.date!==withdrawalDate||m.useKind!=='personal'||m.amountCents!==grossCents||detail.movementId!==m.id||source.entries.some(e=>e.movementId===m.id&&e.sourceVersion===m.version&&e.useKind!=='personal')||r.directInstitutionPaymentToRequiredRecipientReviewed!==true||r.principalResidenceUseReviewed!==true&&r.exceptionKind==='mortgage-hardship'||!balanceProof)return false;
  const balanceFact=r.exceptionKind==='asume'?r.certifiedAccountBalanceBeforeWithdrawal:r.certifiedInstitutionBalanceBeforeWithdrawal;if(!balanceFact?.verified||r.exceptionKind==='asume'&&r.accountBalanceAndDistributionSameAccountReviewed!==true)return false;
  const balance=money(balanceFact.cents),gross=money(grossCents);if(gross>balance||balance===0n)return false;
  if(r.exceptionKind==='asume'){if(r.asumeDebtCertificationReviewed!==true||!Number.isInteger(r.supportDebtMonths)||(r.supportDebtMonths??0)<6||!r.certifiedSupportDebt?.verified)return false;const debt=money(r.certifiedSupportDebt.cents);return debt>0n&&gross===(debt<balance?debt:balance);}
  const hardship=proof(source,r.hardshipEvidenceDocumentId??'',r.hardshipEvidenceDocumentVersion??0);
  if(!hardship||[affidavit.id,eligibility.id,detail.id].includes(hardship.id)||!['unemployment','substantial-income-reduction'].includes(r.hardshipReason??'')||r.employmentOrIncomeReductionEvidenceReviewed!==true||r.lenderImminentForeclosureOrDefaultReviewed!==true||r.lenderBalanceMonthlyPaymentAndArrearsReviewed!==true||r.laborDepartmentAndLayoffOrIncomeAffidavitAndSupportReviewed!==true||r.singleInstitutionAllAccountsAndNoOtherApplicationsReviewed!==true)return false;
  if(r.refinancing!==true&&r.refinancing!==false||r.refinancing===true&&!proof(source,r.refinancingDocumentId??'',r.refinancingDocumentVersion??0))return false;
  return gross<=(balance/2n>2000000n?balance/2n:2000000n);
 }
 if(!r.certifiedEligiblePurposeCost?.verified||money(r.certifiedEligiblePurposeCost.cents)<money(grossCents)||r.fullGrossAppliedToEligiblePurposeReviewed!==true)return false;
 if(r.exceptionKind==='computer'||r.exceptionKind==='renewable-energy'){
  const years=r.exceptionKind==='computer'?6:10,last=r.lastQualifyingWithdrawalDate;
  if(r.certifiedNoOtherQualifyingWithdrawalInLookbackReviewed!==true||r.allInstitutionsLookbackReviewed!==true||last!==null&&(!last||!validDate(last)||last>String(Number(withdrawalDate.slice(0,4))-years)+withdrawalDate.slice(4)))return false;
  if(r.exceptionKind==='computer')return money(grossCents)<=120000n&&r.familyRelationship==='consanguinity'&&Number.isInteger(r.relationshipDegree)&&(r.relationshipDegree??0)>=1&&(r.relationshipDegree??0)<=2&&r.studentAtMostUniversityReviewed===true;
  return money(grossCents)<=2000000n&&r.principalResidenceUseReviewed===true&&['solar','wind','geothermal','ocean-thermal','hydro','renewable-fuels'].includes(r.renewableEnergyType??'')&&r.noFossilFuelReviewed===true;
 }
 if(r.exceptionKind==='residence-damage')return r.principalResidenceUseReviewed===true&&!!r.damageEventDate&&validDate(r.damageEventDate)&&r.damageEventDate>='2025-01-01'&&r.damageEventDate<=withdrawalDate&&r.officialFireOrCivilDefenseCauseReviewed===true&&r.designatedAgencyLossCertificationReviewed===true&&!!proof(source,r.purposeDocumentId??'',r.purposeDocumentVersion??0);
 if(r.exceptionKind==='university')return r.directDependentUniversityEnrollmentOrAcceptanceReviewed===true&&r.itemizedTuitionHousingBooksRequiredEquipmentReviewed===true;
 if(r.exceptionKind==='severe-illness')return ((r.familyRelationship==='consanguinity'&&Number.isInteger(r.relationshipDegree)&&(r.relationshipDegree??0)>=1&&(r.relationshipDegree??0)<=4)||(r.familyRelationship==='affinity'&&Number.isInteger(r.relationshipDegree)&&(r.relationshipDegree??0)>=1&&(r.relationshipDegree??0)<=2))&&r.physicianPrognosisDeathOrPermanentDisabilityReviewed===true&&r.notarizedKinshipAndMedicalUseReviewed===true;
 return false;
}
