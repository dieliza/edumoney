import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_IRA_PR_SOURCE_ELECTION_RULE,iraPublicRetireeReviewTemplate2026,type IraPublicRetireeReview2026} from './pr-2026-ira-pr-source-election';
import {money,safe} from './pr-2026-exact';

export type IraConversionPrElection2026={electionCategory?:'pr-source-non-bank'|'pr-public-retiree-non-bank';publicRetireeReview?:IraPublicRetireeReview2026;
 electionDocumentId:string;electionDocumentVersion:number;electionDate:string;
 withholdingAdjustmentId:string;certifiedEligibleEarnings:ConfirmedMoney;certifiedPreferentialTaxRetained:ConfirmedMoney;
 institutionCertifiedPrSourceNonBankEarningsReviewed:boolean;
 electionExercisedBeforeTrusteePaymentReviewed:boolean;
 preferentialTaxRetainedAndRemittedByTrusteeReviewed:boolean;
 preferentialWithholdingNotPenaltyReviewed:boolean;noFeesReviewed:boolean;
};
export type IraConversionPrElectionContext2026={originAccountId:string;paymentDate:string;grossCents:number;baseCents:number;netTransferredCents:number;documentId:string;documentVersion:number};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** 1081.03(d)(4)(A)(i),(ii) incorporates1081.02(d); a qualified conversion
 * is exempt from(g). This narrow path requires the actual10% tax retained on
 * ALL certified non-bank taxable earnings under the PR-source category or the
 * named PR public retirement systems. No bank category, invented withholding,
 * historical12.5% or federal return. */
export function verifyIraConversionPrElection2026(source:TaxSnapshot,proof:IraConversionPrElection2026,context:IraConversionPrElectionContext2026,reservedAdjustmentIds:readonly string[]=[]){
 const category=proof.electionCategory??'pr-source-non-bank',publicRetiree=category==='pr-public-retiree-non-bank';
 const pending:string[]=[];
 const current=(id:string,version:number)=>{const docs=source.documents.filter(d=>d.id===id&&!d.deletedAt);return docs.length===1&&docs[0].version===version&&['received','corrected'].includes(docs[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt);};
 const accounts=source.ira?.accounts.filter(a=>a.id===context.originAccountId)??[],a=accounts[0];
 if(source.year!==2026||!source.ira||source.ira.problems.length||accounts.length!==1||a.type!=='pr_deductible'||!date(context.paymentDate)||!context.paymentDate.startsWith('2026-')||!date(a.opened)||a.opened>context.paymentDate)pending.push('IRA-conversion-election-source');
 if(!['pr-source-non-bank','pr-public-retiree-non-bank'].includes(category)||(publicRetiree?proof.institutionCertifiedPrSourceNonBankEarningsReviewed!==false:!proof.institutionCertifiedPrSourceNonBankEarningsReviewed||!!proof.publicRetireeReview)||!proof.electionExercisedBeforeTrusteePaymentReviewed||!proof.preferentialTaxRetainedAndRemittedByTrusteeReviewed||!proof.preferentialWithholdingNotPenaltyReviewed||!proof.noFeesReviewed)pending.push('IRA-conversion-election-scope');
 if(!current(context.documentId,context.documentVersion)||!current(proof.electionDocumentId,proof.electionDocumentVersion)||!date(proof.electionDate)||proof.electionDate>context.paymentDate)pending.push('IRA-conversion-election-current-evidence');
 if(publicRetiree){const p=proof.publicRetireeReview;if(!p||!['pr-government-instrumentalities','pr-judiciary','pr-teachers'].includes(p.system)||!date(p.benefitsStartedOn)||p.benefitsStartedOn>context.paymentDate||!p.namedSystemAndActiveRetirementBenefitsReviewed||!p.institutionCertifiedNonBankDistributionReviewed||!current(p.benefitsDocumentId,p.benefitsDocumentVersion))pending.push('IRA-conversion-election-public-retiree-evidence');}
 const adjustments=source.ira?.withdrawalAdjustments?.filter(a=>a.id===proof.withholdingAdjustmentId)??[],adjustment=adjustments[0];
 if(adjustments.length!==1||adjustment.reversed||adjustment.accountId!==context.originAccountId||adjustment.date!==context.paymentDate||reservedAdjustmentIds.includes(proof.withholdingAdjustmentId))pending.push('IRA-conversion-election-retention');
 let retainedCents:number|null=null;
 try{
  const gross=money(context.grossCents),base=money(context.baseCents),net=money(context.netTransferredCents),earnings=money(proof.certifiedEligibleEarnings.cents),retained=money(proof.certifiedPreferentialTaxRetained.cents),rate=BigInt(PR_2026_IRA_PR_SOURCE_ELECTION_RULE.rateBasisPoints);
  if(!proof.certifiedEligibleEarnings.verified||!proof.certifiedPreferentialTaxRetained.verified||gross===0n||base>gross||earnings===0n||gross-base!==earnings||earnings*rate%10000n!==0n||retained!==earnings*rate/10000n||gross-retained!==net||net===0n||adjustment?.amountCents!==-proof.certifiedPreferentialTaxRetained.cents)pending.push('IRA-conversion-election-certified-net');
  if(!pending.length)retainedCents=safe(retained);
 }catch{pending.push('IRA-conversion-election-invalid-amount');}
 return {ruleVersion:'PR-2026-IRA-conversion-PR-source-election.2',pending:[...new Set(pending)],rateBasisPoints:PR_2026_IRA_PR_SOURCE_ELECTION_RULE.rateBasisPoints,retainedCents,adjustmentId:pending.length?null:proof.withholdingAdjustmentId,financialWrites:false as const};
}
export function iraConversionPrElectionTemplate2026(electionCategory:'pr-source-non-bank'|'pr-public-retiree-non-bank'='pr-source-non-bank'):IraConversionPrElection2026{return {electionCategory,...electionCategory==='pr-public-retiree-non-bank'?{publicRetireeReview:iraPublicRetireeReviewTemplate2026()}:{},electionDocumentId:'',electionDocumentVersion:0,electionDate:'',withholdingAdjustmentId:'',certifiedEligibleEarnings:{cents:0,verified:false},certifiedPreferentialTaxRetained:{cents:0,verified:false},institutionCertifiedPrSourceNonBankEarningsReviewed:false,electionExercisedBeforeTrusteePaymentReviewed:false,preferentialTaxRetainedAndRemittedByTrusteeReviewed:false,preferentialWithholdingNotPenaltyReviewed:false,noFeesReviewed:false};}
