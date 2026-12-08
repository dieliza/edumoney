import {prepareIraHomeCapitalContext2026} from './pr-2026-ira-home-capital';
import {coordinateIraBankQuarterExclusion2026} from './pr-2026-ira-bank-quarter-coordination';
import {iraInterestTreatment2026} from './pr-2026-ira-bank-exclusion';
import {reviewDirectIraConversions2026,type DirectIraConversion2026} from './pr-2026-ira-conversions';
import {coordinateIraBankExclusion2026} from './pr-2026-ira-bank-coordination';
import {reconcileIraHomeDeferrals2026} from './pr-2026-ira-home-deferrals';
import {reconcileOrdinaryIraWithdrawals2026} from './pr-2026-ira-ordinary-withdrawals';
import {reconcileQualifiedIraWithdrawals2026} from './pr-2026-ira-qualified-withdrawals';
import {reconcileIraRollovers2026} from './pr-2026-ira-rollovers';
import type {TaxSnapshot} from '../tax/types';
import type {ReviewedCase2026} from './pr-2026-reviewed-case';
export type IraDistributionReviews2026=Pick<ReviewedCase2026,'iraHomeDeferrals'|'ordinaryIraWithdrawals'|'qualifiedIraWithdrawals'|'iraRollovers'|'capitalShort'|'married'>;
/** The return and IRA estimator share this read-only distribution coordination.
 * No new eligibility, withholding, cash, or annual contribution is invented. */
export function reconcileIraDistributions2026(source:TaxSnapshot,facts:IraDistributionReviews2026,iraOwners:readonly string[]=['a'],originalCapitalSource?:TaxSnapshot){
  const needsCapital=(facts.iraHomeDeferrals??[]).some(r=>r.dispositionReview&&(r.dispositionReview.propertyGainTreatment==='linked-capital-review'||!!facts.capitalShort));
  const capitalContext=needsCapital?prepareIraHomeCapitalContext2026(originalCapitalSource??source,facts.capitalShort,iraOwners,iraOwners.length===2,!!facts.married):undefined;
  const homeDeferrals=reconcileIraHomeDeferrals2026(source,facts.iraHomeDeferrals??[],iraOwners,capitalContext);
  if(homeDeferrals.pending.length)return {pending:homeDeferrals.pending};
  const conversionRows=(facts.iraRollovers??[]).filter(r=>r.mode==='direct-taxable-conversion'||r.mode==='indirect-taxable-conversion').map(r=>({...r,...r.conversionReview,conversionKind:r.mode==='indirect-taxable-conversion'?'indirect':'direct'}) as DirectIraConversion2026);
  const distributionLines=new Set<string>();for(const row of [...(facts.ordinaryIraWithdrawals??[]),...conversionRows]){const d=homeDeferrals.source.documents.find(d=>d.id===row.documentId&&!d.deletedAt),key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d?.sha256??'')?d!.sha256.toLowerCase():row.documentId,row.certificateLineId.trim()]);if(distributionLines.has(key))return {pending:['IRA-conversion-document-line-reuse']};distributionLines.add(key);}
  const conversionPreview=reviewDirectIraConversions2026(homeDeferrals.source,conversionRows,iraOwners);
  if(conversionPreview.pending.length)return {pending:conversionPreview.pending};
  const ordinaryBankRows=(facts.ordinaryIraWithdrawals??[]).filter(r=>iraInterestTreatment2026(r)==='eligible-reviewed'&&r.interestCreditReview);
  if(ordinaryBankRows.some(r=>r.interestCreditReview?.bankQuarterReview&&r.prSourceElectionReview?.bankQuarterReview&&JSON.stringify(r.interestCreditReview.bankQuarterReview)!==JSON.stringify(r.prSourceElectionReview.bankQuarterReview)))return {pending:['IRA-bank-election-quarter-contradictory-proof']};
  const bankQuarter=coordinateIraBankQuarterExclusion2026(homeDeferrals.source,[...ordinaryBankRows.map(r=>({id:'ordinary:'+r.id,taxpayerId:r.taxpayerId,paymentDate:homeDeferrals.source.ira?.withdrawals.find(w=>w.id===r.withdrawalId)?.date??'',certifiedEligibleInterest:r.interestCreditReview!.certifiedEligibleTaxableInterest,certifiedExclusionAtSource:r.interestCreditReview!.certifiedAnnualExclusionAtSource??{cents:0,verified:true},quarterReview:r.interestCreditReview!.bankQuarterReview??r.prSourceElectionReview?.bankQuarterReview})),...conversionPreview.reviewed.filter(r=>r.interestCreditReview).map(r=>({id:'conversion:'+r.id,taxpayerId:r.taxpayerId,paymentDate:r.date,certifiedEligibleInterest:r.interestCreditReview!.certifiedEligibleTaxableInterest,certifiedExclusionAtSource:r.interestCreditReview!.certifiedAnnualExclusionAtSource??{cents:0,verified:true},quarterReview:r.interestCreditReview!.bankQuarterReview}))],iraOwners);
  if(bankQuarter.pending.length)return {pending:bankQuarter.pending};
  const bankCoordination=coordinateIraBankExclusion2026(facts.ordinaryIraWithdrawals??[],conversionPreview.reviewed.filter(r=>r.interestCreditReview).map(r=>({id:r.id,taxpayerId:r.taxpayerId,interestTreatment:'eligible-reviewed' as const,interestCreditReview:r.interestCreditReview})));
  if(bankCoordination.pending.length)return {pending:bankCoordination.pending};
  const ordinaryWithdrawals=reconcileOrdinaryIraWithdrawals2026(homeDeferrals.source,facts.ordinaryIraWithdrawals??[],iraOwners,bankCoordination.ordinary);
  if(ordinaryWithdrawals.pending.length)return {pending:ordinaryWithdrawals.pending};
  const qualifiedWithdrawals=reconcileQualifiedIraWithdrawals2026(ordinaryWithdrawals.source,facts.qualifiedIraWithdrawals??[],iraOwners);
  if(qualifiedWithdrawals.pending.length)return {pending:qualifiedWithdrawals.pending};
  const rollovers=reconcileIraRollovers2026(qualifiedWithdrawals.source,facts.iraRollovers??[],iraOwners,{bankExclusion:bankCoordination.conversions,reservedAdjustmentIds:ordinaryWithdrawals.usedAdjustmentIds});
  if(rollovers.pending.length)return {pending:rollovers.pending};
 return {pending:[] as string[],homeDeferrals,ordinaryWithdrawals,qualifiedWithdrawals,rollovers};
}
