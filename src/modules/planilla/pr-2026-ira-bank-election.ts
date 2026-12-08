import {verifyIraInheritedEvidence2026} from './pr-2026-ira-inherited-evidence';
import type {TaxSnapshot} from '../tax/types';
import type {OrdinaryIraWithdrawal2026} from './pr-2026-ira-ordinary-withdrawals';
import type {ConfirmedMoney} from './pr-core-candidate';
import {iraInterestTreatment2026} from './pr-2026-ira-bank-exclusion';
import {money} from './pr-2026-exact';
export const PR_2026_IRA_BANK_ELECTION_RULE={id:'PR-2026-IRA-bank-election.2',year:2026,rateBasisPoints:1000,quarterSourceExclusionCents:2500,section:'1081.02(d)(1)(B),(E);1023.04(b)(1)(C),(D);1031.02(a)(3)(K)'} as const;
export type IraBankElectionQuarterReview2026={documentId:string;documentVersion:number;selectedPayingBankRef:string;certifiedQuarterExclusionElsewhere:ConfirmedMoney;selectedInstitutionAndCompleteQuarterReviewed:boolean};
export const iraBankElectionQuarterTemplate2026=():IraBankElectionQuarterReview2026=>({documentId:'',documentVersion:0,selectedPayingBankRef:'',certifiedQuarterExclusionElsewhere:{cents:0,verified:false},selectedInstitutionAndCompleteQuarterReviewed:false});
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const quarter=(d:string)=>d.slice(0,4)+'-'+Math.floor((Number(d.slice(5,7))-1)/3);
/** Eligibility and quarterly at-source reconciliation for a pure-bank IRA
 * distribution. Annual100 exclusion is independently shared by the existing
 * bank-exclusion engine; no money is posted and no quarterly refund is invented.
 */
export function verifyIraBankElection2026(source:TaxSnapshot,r:OrdinaryIraWithdrawal2026,rows:readonly OrdinaryIraWithdrawal2026[],paymentDate:string,accountTaxable:bigint){
 const pending:string[]=[],e=r.prSourceElectionReview,c=r.interestCreditReview;
 const current=(id:string,version:number)=>{const docs=source.documents.filter(d=>d.id===id&&!d.deletedAt);return docs.length===1&&docs[0].version===version&&['received','corrected'].includes(docs[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt);};
 const inherited=r.withdrawalAgeMode==='beneficiary-pr-source-election10',withdrawal=source.ira?.withdrawals.find(w=>w.id===r.withdrawalId),account=source.ira?.accounts.find(a=>a.id===withdrawal?.accountId);if(inherited&&(!account||!verifyIraInheritedEvidence2026(source,r.inheritedOrdinaryReview,paymentDate,account.opened))){pending.push('IRA-bank-election-inherited-evidence');return pending;}
 if(!e||e.electionCategory!=='pr-bank-interest'||!e.bankOnlyDistributionReviewed||e.institutionCertifiedPrSourceNonBankEarningsReviewed||e.publicRetireeReview||(r.withdrawalAgeMode==='beneficiary-pr-source-election10'?e.noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed!==false:!e.noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed)||!e.electionExercisedBeforeTrusteePaymentReviewed||!e.preferentialTaxRetainedAndRemittedByTrusteeReviewed||!e.preferentialWithholdingNotPenaltyReviewed||!date(e.electionDate)||e.electionDate>paymentDate||inherited&&e.electionDate<r.inheritedOrdinaryReview!.deathDate||!current(e.electionDocumentId,e.electionDocumentVersion)||!r.certifiedTaxable?.verified||money(r.certifiedTaxable.cents)!==accountTaxable||!r.distributionBasisAllocationReviewed||!c?.certifiedEligibleTaxableInterest.verified||money(c.certifiedEligibleTaxableInterest.cents)!==accountTaxable||!c.certifiedAnnualExclusionAtSource?.verified){pending.push('IRA-bank-election-scope');return pending;}
 const atSource=money(c.certifiedAnnualExclusionAtSource.cents);
 if(atSource===0n)return pending;
 const q=e.bankQuarterReview;
 if(!q||!q.selectedPayingBankRef.trim()||!q.certifiedQuarterExclusionElsewhere.verified||!q.selectedInstitutionAndCompleteQuarterReviewed||!current(q.documentId,q.documentVersion)){pending.push('IRA-bank-election-quarter-evidence');return pending;}
 const outside=money(q.certifiedQuarterExclusionElsewhere.cents);let within=0n;
 for(const other of rows){
  const ws=source.ira?.withdrawals.filter(w=>w.id===other.withdrawalId)??[],w=ws[0];
  if(other.taxpayerId!==r.taxpayerId||iraInterestTreatment2026(other)!=='eligible-reviewed'||ws.length!==1||!date(w.date)||quarter(w.date)!==quarter(paymentDate))continue;
  const credit=other.interestCreditReview;
  if(!credit?.certifiedAnnualExclusionAtSource?.verified){pending.push('IRA-bank-election-quarter-complete-review');continue;}
  within+=money(credit.certifiedAnnualExclusionAtSource.cents);
  const otherQ=other.prSourceElectionReview?.bankQuarterReview;
  if(money(credit.certifiedAnnualExclusionAtSource.cents)>0n&&other.prSourceElectionReview?.electionCategory==='pr-bank-interest'&&(!otherQ?.certifiedQuarterExclusionElsewhere.verified||money(otherQ.certifiedQuarterExclusionElsewhere.cents)!==outside||otherQ.selectedPayingBankRef.trim()!==q.selectedPayingBankRef.trim()))pending.push('IRA-bank-election-quarter-complete-review');
 }
 if(outside+within>BigInt(PR_2026_IRA_BANK_ELECTION_RULE.quarterSourceExclusionCents))pending.push('IRA-bank-election-quarter-limit');
 return [...new Set(pending)];
}
