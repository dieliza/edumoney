import {safe} from './pr-2026-exact';
import {reconcilePriorIraHome2026} from './pr-2026-ira-prior-home';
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
  const homeRows=facts.iraHomeDeferrals??[],priorRows=homeRows.filter(r=>r.deferralOrigin==='certified-prior-year'),currentRows=homeRows.filter(r=>(r.deferralOrigin??'current-year-withdrawal')==='current-year-withdrawal');
  if(homeRows.some(r=>!['current-year-withdrawal','certified-prior-year'].includes(r.deferralOrigin??'current-year-withdrawal')||(r.deferralOrigin==='certified-prior-year')!==!!r.priorYearReview)||new Set(homeRows.map(r=>r.id)).size!==homeRows.length)return {pending:['IRA-home-prior-origin-proof']};
  const fundingKey=(r:typeof homeRows[number])=>{const id=r.purpose==='construction'?r.constructionPaymentDocumentId:r.deedDocumentId;if(!id)return null;const d=source.documents.find(d=>d.id===id&&!d.deletedAt);return d&&/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():id;};
  const normalizeProperty=(s:string)=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' '),priorProperties=new Set(priorRows.map(r=>normalizeProperty(r.propertyRef))),firstProperties=new Map<string,string>();for(const r of homeRows){if(!r.taxpayerId||!r.propertyRef.trim())continue;const k=normalizeProperty(r.propertyRef);if(firstProperties.has(r.taxpayerId)&&firstProperties.get(r.taxpayerId)!==k)return {pending:['IRA-home-prior-first-residence-identity']};firstProperties.set(r.taxpayerId,k);}
  const priorDeeds=new Set(priorRows.map(fundingKey).filter(Boolean));if(currentRows.some(r=>{const k=fundingKey(r);return k&&priorDeeds.has(k)||priorProperties.has(normalizeProperty(r.propertyRef));}))return {pending:['IRA-home-prior-mixed-year-funding-review']};
  const houseLines=new Set<string>();for(const r of homeRows){if(!r.documentId||!r.certificateLineId.trim())continue;const d=source.documents.find(d=>d.id===r.documentId&&!d.deletedAt),key=JSON.stringify([d&&/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():r.documentId,r.certificateLineId.trim()]);if(houseLines.has(key))return {pending:['IRA-home-prior-duplicate-certificate']};houseLines.add(key);}
  const priorHome=reconcilePriorIraHome2026(source,priorRows,iraOwners,capitalContext);if(priorHome.pending.length)return {pending:priorHome.pending};
  const currentHome=reconcileIraHomeDeferrals2026(priorHome.source,currentRows,iraOwners,capitalContext);if(currentHome.pending.length)return {pending:currentHome.pending};
  const homeDeferrals={...currentHome,recognizedIncomeCents:safe(BigInt(currentHome.recognizedIncomeCents??0)+BigInt(priorHome.recognizedIncomeCents??0)),priorOutstandingDeferredCents:priorHome.outstandingDeferredCents,priorReviewedCount:priorHome.reviewedCount,assignments:[...priorHome.assignments,...currentHome.assignments],incomeOwners:[...priorHome.incomeOwners,...currentHome.incomeOwners],obligations:[...priorHome.obligations,...currentHome.obligations]};
  const conversionRows=(facts.iraRollovers??[]).filter(r=>r.mode==='direct-taxable-conversion'||r.mode==='indirect-taxable-conversion').map(r=>({...r,...r.conversionReview,conversionKind:r.mode==='indirect-taxable-conversion'?'indirect':'direct'}) as DirectIraConversion2026);
  const distributionLines=new Set<string>(houseLines);for(const row of [...(facts.ordinaryIraWithdrawals??[]),...(facts.qualifiedIraWithdrawals??[]),...conversionRows]){const d=homeDeferrals.source.documents.find(d=>d.id===row.documentId&&!d.deletedAt),key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d?.sha256??'')?d!.sha256.toLowerCase():row.documentId,row.certificateLineId.trim()]);if(distributionLines.has(key))return {pending:['IRA-conversion-document-line-reuse']};distributionLines.add(key);}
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
