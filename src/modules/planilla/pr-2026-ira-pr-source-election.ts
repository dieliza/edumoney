import {verifyIraInheritedEvidence2026,type IraInheritedOrdinaryReview2026} from './pr-2026-ira-inherited-evidence';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';
/** Code1081.02(d)(1)(C),(D),(E),(F): post2018 election for certified non-bank earnings
 * under the PR-source category or the named PR public retirement systems. This validates evidence and cash already posted;
 * it does not choose an election, post cash, or settle the annual return.
 */
export const PR_2026_IRA_PR_SOURCE_ELECTION_RULE={id:'PR-2026-IRA-PR-source-election-evidence.4',year:2026,rateBasisPoints:1000,section:'1081.02(d)(1)(C),(D),(E),(F)'} as const;
export type IraElectionCategory2026='pr-source-non-bank'|'pr-public-retiree-non-bank'|'pr-bank-interest';
export type IraPublicRetireeReview2026={system:'pending'|'pr-government-instrumentalities'|'pr-judiciary'|'pr-teachers';benefitsDocumentId:string;benefitsDocumentVersion:number;benefitsStartedOn:string;namedSystemAndActiveRetirementBenefitsReviewed:boolean;institutionCertifiedNonBankDistributionReviewed:boolean};
export const iraPublicRetireeReviewTemplate2026=():IraPublicRetireeReview2026=>({system:'pending',benefitsDocumentId:'',benefitsDocumentVersion:0,benefitsStartedOn:'',namedSystemAndActiveRetirementBenefitsReviewed:false,institutionCertifiedNonBankDistributionReviewed:false});
export type IraPrSourceElection2026={holderKind?:'owner'|'individual-beneficiary';inheritedOrdinaryReview?:IraInheritedOrdinaryReview2026;electionCategory?:IraElectionCategory2026;publicRetireeReview?:IraPublicRetireeReview2026;id:string;taxpayerId:string;withdrawalId:string;withdrawalVersion:number;birthDate:string;documentId:string;documentVersion:number;certificateLineId:string;electionDocumentId:string;electionDocumentVersion:number;electionDate:string;withholdingAdjustmentId:string;existingIncomeMovementId:string|null;existingIncomeMovementVersion:number;certifiedGross:ConfirmedMoney;certifiedAllocatedExemptBasis:ConfirmedMoney;certifiedEligibleEarnings:ConfirmedMoney;certifiedPreferentialTaxRetained:ConfirmedMoney;ownQualifiedPrDeductibleAccountReviewed:boolean;institutionGrossBasisDatesAndBirthReviewed:boolean;institutionCertifiedPrSourceNonBankEarningsReviewed:boolean;noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed:boolean;electionExercisedBeforeTrusteePaymentReviewed:boolean;allocatedTaxBasisNotTotalAccountReviewed:boolean;preferentialTaxRetainedAndRemittedByTrusteeReviewed:boolean;preferentialWithholdingNotPenaltyReviewed:boolean;noSeparateIncomeRecordedReviewed:boolean};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function reviewIraPrSourceElection2026(source:TaxSnapshot,rows:IraPrSourceElection2026[],owners:readonly string[]=['a'],reservedAdjustmentIds:readonly string[]=[]){
 const pending:string[]=[],seen=new Set<string>(),withdrawals=new Set<string>(),adjustments=new Set(reservedAdjustmentIds),lines=new Set<string>(),incomes=new Set<string>(),births=new Map<string,string>();
 const reviewed:{id:string;taxpayerId:string;withdrawalId:string;grossCents:number;eligibleEarningsCents:number;basisCents:number;retainedPreferentialTaxCents:number;existingIncomeMovementId:string|null;withholdingAdjustmentId:string}[]=[];
 const current=(id:string,version:number)=>{const d=source.documents.filter(d=>d.id===id&&!d.deletedAt);return d.length===1&&d[0].version===version&&['received','corrected'].includes(d[0].status)&&!source.documents.some(n=>n.supersedesId===id&&!n.deletedAt)?d[0]:null;};
 if(source.year!==2026||rows.length&&!source.ira)pending.push('IRA-final-source');
 for(const r of rows){
  const inherited=r.holderKind==='individual-beneficiary',holder=r.holderKind??'owner',category=r.electionCategory??'pr-source-non-bank',publicRetiree=category==='pr-public-retiree-non-bank';
  if(!['pr-source-non-bank','pr-public-retiree-non-bank'].includes(category)||!publicRetiree&&r.publicRetireeReview||publicRetiree&&r.institutionCertifiedPrSourceNonBankEarningsReviewed){pending.push('IRA-final-category-evidence');continue;}
  if(!r.id.trim()||seen.has(r.id)||withdrawals.has(r.withdrawalId)||!owners.includes(r.taxpayerId)||!['owner','individual-beneficiary'].includes(holder)||(inherited?r.ownQualifiedPrDeductibleAccountReviewed!==false||r.noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed!==false:!r.ownQualifiedPrDeductibleAccountReviewed||!r.noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed||!!r.inheritedOrdinaryReview)||!r.institutionGrossBasisDatesAndBirthReviewed||!publicRetiree&&!r.institutionCertifiedPrSourceNonBankEarningsReviewed||!r.electionExercisedBeforeTrusteePaymentReviewed||!r.allocatedTaxBasisNotTotalAccountReviewed||!r.preferentialTaxRetainedAndRemittedByTrusteeReviewed||!r.preferentialWithholdingNotPenaltyReviewed){pending.push('IRA-final-scope');continue;}
  seen.add(r.id);withdrawals.add(r.withdrawalId);
  const ws=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],w=ws[0],as=source.ira?.accounts.filter(a=>a.id===w?.accountId)??[],a=as[0];
  if(ws.length!==1||w.version!==r.withdrawalVersion||as.length!==1||a.type!=='pr_deductible'||!date(a.opened)||!date(w.date)||!w.date.startsWith('2026-')||a.opened>w.date){pending.push('IRA-final-current-withdrawal');continue;}
  if(inherited&&!verifyIraInheritedEvidence2026(source,r.inheritedOrdinaryReview,w.date,a.opened)){pending.push('IRA-final-inherited-beneficiary-evidence');continue;}
  if(!date(r.birthDate)||r.birthDate>w.date||births.has(r.taxpayerId)&&births.get(r.taxpayerId)!==r.birthDate||Number(w.date.slice(0,4))-Number(r.birthDate.slice(0,4))-(w.date.slice(5)<r.birthDate.slice(5)?1:0)<60){pending.push('IRA-final-age-penalty-review');continue;}
  births.set(r.taxpayerId,r.birthDate);
  if(publicRetiree){
   const p=r.publicRetireeReview;
   if(!p||!['pr-government-instrumentalities','pr-judiciary','pr-teachers'].includes(p.system)||!date(p.benefitsStartedOn)||p.benefitsStartedOn>w.date||!p.namedSystemAndActiveRetirementBenefitsReviewed||!p.institutionCertifiedNonBankDistributionReviewed||!current(p.benefitsDocumentId,p.benefitsDocumentVersion)){pending.push('IRA-final-public-retiree-evidence');continue;}
  }
  const d=current(r.documentId,r.documentVersion),e=current(r.electionDocumentId,r.electionDocumentVersion);
  if(!d||!e||!date(r.electionDate)||r.electionDate>w.date||inherited&&r.electionDate<r.inheritedOrdinaryReview!.deathDate||!r.certificateLineId.trim()){pending.push('IRA-final-current-election-evidence');continue;}
  const key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id,r.certificateLineId.trim()]);
  if(lines.has(key)){pending.push('IRA-final-certificate-reuse');continue;}lines.add(key);
  if(!r.certifiedGross.verified||!r.certifiedAllocatedExemptBasis.verified||!r.certifiedEligibleEarnings.verified||!r.certifiedPreferentialTaxRetained.verified){pending.push('IRA-final-certified-amounts');continue;}
  const gross=money(r.certifiedGross.cents),basis=money(r.certifiedAllocatedExemptBasis.cents),earnings=money(r.certifiedEligibleEarnings.cents),retained=money(r.certifiedPreferentialTaxRetained.cents);
  if(gross===0n||earnings===0n||gross!==basis+earnings||earnings%10n!==0n||retained!==earnings/10n||gross-retained!==money(w.amountCents)){pending.push('IRA-final-gross-basis-net-tax');continue;}
  const adj=source.ira?.withdrawalAdjustments?.filter(a=>a.id===r.withholdingAdjustmentId)??[];
  if(adj.length!==1||adj[0].accountId!==w.accountId||adj[0].date!==w.date||adj[0].reversed!==false||adj[0].amountCents!==-r.certifiedPreferentialTaxRetained.cents||adjustments.has(adj[0].id)){pending.push('IRA-final-recorded-retention');continue;}
  adjustments.add(adj[0].id);
  if(r.existingIncomeMovementId){const ms=source.movements.filter(m=>m.id===r.existingIncomeMovementId&&!m.deletedAt),m=ms[0];if(ms.length!==1||m.version!==r.existingIncomeMovementVersion||m.kind!=='income'||m.date!==w.date||m.amountCents!==w.amountCents||m.grossCents!==r.certifiedGross.cents||m.withholdingCents!==r.certifiedPreferentialTaxRetained.cents||d.movementId!==m.id||incomes.has(m.id)){pending.push('IRA-final-existing-income');continue;}incomes.add(m.id);}
  else if(!r.noSeparateIncomeRecordedReviewed||d.movementId!==null){pending.push('IRA-final-separate-income-review');continue;}
  reviewed.push({id:r.id,taxpayerId:r.taxpayerId,withdrawalId:w.id,grossCents:safe(gross),eligibleEarningsCents:safe(earnings),basisCents:safe(basis),retainedPreferentialTaxCents:safe(retained),existingIncomeMovementId:r.existingIncomeMovementId,withholdingAdjustmentId:adj[0].id});
 }
 return {ruleVersion:PR_2026_IRA_PR_SOURCE_ELECTION_RULE.id,pending:[...new Set(pending)],reviewed:pending.length?[]:reviewed,financialWrites:false as const,annualSettlementReady:false as const};
}
