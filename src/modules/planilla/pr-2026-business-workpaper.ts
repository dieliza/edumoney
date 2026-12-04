import {preparePriorLossSeries2026,type PriorLossYear2026} from './pr-2026-prior-loss-series';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {preparePr2026AnnexWorkpaper,AnnexActivity} from './pr-2026-annex-workpaper';
import {candidateInventory2026,candidateDepreciation2026,candidateCurrentLosses2026,candidatePriorLoss2026,type InventoryFacts,type DepreciationAsset} from './pr-2026-business-adjustments';
import {candidateStatus,exact,money,safe,rational,parseExact,minus} from './pr-2026-exact';

export type BusinessAdjustmentFacts={
 /** This route covers ordinary K, M or reviewed taxable N activities, plus taxable salary only. */
 completeOrdinarySourcesReviewed:boolean;principalId:string;
 qualifyingPensionTaxable?:ConfirmedMoney;
 businesses:{
  id:string;activity:'K'|'M'|'N';rentalReview?:{ordinaryTaxableRentalReviewed:boolean;noPersonalTransientUseOrSpecialExemptionReviewed:boolean;leasesAndExpenseAllocationReviewed:boolean};inventory:InventoryFacts|null;
  assets:{facts:DepreciationAsset;acquisitionMovementId:string|null;ledgerAcquisition:ConfirmedMoney|null}[];
  priorLoss?:Parameters<typeof candidatePriorLoss2026>[0];
  priorLosses?:PriorLossYear2026[];
 }[];
};
/** Replaces acquisition debits with reviewed COGS/depreciation once, then limits losses.
 * External historical assets need reviewed basis/history; a 2026 acquisition must reconcile
 * with an excluded capital debit in the current ledger. Does not write ledger or prior losses.
 */
export function preparePr2026BusinessAdjustments(workpaper:ReturnType<typeof preparePr2026AnnexWorkpaper>,f:BusinessAdjustmentFacts,source?:TaxSnapshot){
 const pending=[...workpaper.pending],seen=new Set<string>(),seenActivities=new Set<AnnexActivity>(),assetsUsed=new Set<string>(),capitalUsed=new Set<string>(),priorEvidence=new Set<string>(),assetScheduleLines=new Set<string>();
 const businesses:{id:string;net:ReturnType<typeof exact>}[]=[];
 const inventoryResults:ReturnType<typeof candidateInventory2026>[]=[];
 const depreciationResults:ReturnType<typeof candidateDepreciation2026>[]=[];
 const priorLossResults:ReturnType<typeof candidatePriorLoss2026>[]=[];
 const priorLossSeriesResults:ReturnType<typeof preparePriorLossSeries2026>[]=[];
 const pensionGross=workpaper.activities.find(b=>b.activity==='pension')?.grossCents??0;
 const pension=f.qualifyingPensionTaxable;
 if((pensionGross&&!pension?.verified)||(pension?.verified&&pension.cents>pensionGross))pending.push('business-pension-taxable-review');
 const pensionTaxable=pension?.verified?safe(money(pension.cents)):0;
 let grossForReduction=BigInt(workpaper.activities.find(b=>b.activity==='salary')?.grossCents??0)+BigInt(pensionTaxable)+BigInt(workpaper.activities.find(b=>b.activity==='ordinary-retirement')?.grossCents??0);
 if(!f.completeOrdinarySourcesReviewed)pending.push('business-complete-ordinary-sources-review');
 for(const b of f.businesses){
  if(!b.id.trim()||seen.has(b.id)||seenActivities.has(b.activity)||!['K','M','N'].includes(b.activity)){pending.push(`business-identity:${b.id}`);continue;}
  seen.add(b.id);seenActivities.add(b.activity);
  if(b.activity==='N'&&(!b.rentalReview?.ordinaryTaxableRentalReviewed||!b.rentalReview.noPersonalTransientUseOrSpecialExemptionReviewed||!b.rentalReview.leasesAndExpenseAllocationReviewed))pending.push('business-rental-scope-review');
  const bucket=workpaper.activities.find(a=>a.activity===b.activity);
  if(!bucket){pending.push(`business-missing-ledger:${b.id}`);continue;}
  let net=rational(money(bucket.grossCents)-money(bucket.reviewedExpenseCents));
  let businessGross=money(bucket.grossCents);
  const inventoryDebits=workpaper.deferredCosts.filter(c=>c.activity===b.activity&&c.treatment==='inventory');
  if(b.activity==='K'){
   if(!b.inventory||b.inventory.businessId!==b.id){pending.push(`business-inventory:${b.id}`);continue;}
   const result=candidateInventory2026(b.inventory);inventoryResults.push(result);pending.push(...result.pending);
   if(result.costOfGoodsSoldCents!==null){
    if(safe(inventoryDebits.reduce((n,c)=>n+money(c.cents),0n))!==result.ledgerAcquisitionsCents)pending.push(`business-inventory-ledger-reconciliation:${b.id}`);
    net=minus(net,rational(money(result.costOfGoodsSoldCents)));
    businessGross-=money(result.costOfGoodsSoldCents);
   }
  }else if(b.inventory!==null||inventoryDebits.length){pending.push(`business-service-inventory-not-supported:${b.id}`);}
  for(const asset of b.assets){
   if(assetsUsed.has(asset.facts.id)||asset.facts.businessId!==b.id){pending.push(`business-asset-identity:${asset.facts.id}`);continue;}
   assetsUsed.add(asset.facts.id);
   if(asset.facts.acquiredOn.startsWith('2026-')){
    const debit=workpaper.deferredCosts.find(c=>c.activity===b.activity&&c.treatment==='capital'&&c.movementId===asset.acquisitionMovementId);
    if(!debit||capitalUsed.has(debit.movementId)||!asset.ledgerAcquisition?.verified||asset.ledgerAcquisition.cents!==debit.cents){pending.push(`business-capital-ledger-reconciliation:${asset.facts.id}`);continue;}
    money(asset.ledgerAcquisition.cents);capitalUsed.add(debit.movementId);
   }else if(asset.acquisitionMovementId!==null){pending.push(`business-historical-asset-link:${asset.facts.id}`);continue;}
   if(asset.facts.automobileReview){const r=asset.facts.automobileReview,key=JSON.stringify([r.documentId,r.certificateLineId]);if(assetScheduleLines.has(key))pending.push('asset-automobile-evidence-reuse');assetScheduleLines.add(key);}
   const result=candidateDepreciation2026(asset.facts,source);depreciationResults.push(result);pending.push(...result.pending);
   if(result.deduction)net=minus(net,parseExact(result.deduction));
  }
  for(const row of b.priorLosses??[]){const key=JSON.stringify([row.documentId,row.certificateLineId]);if(priorEvidence.has(key))pending.push('business-prior-loss-evidence-reuse');priorEvidence.add(key);}
  if(b.priorLoss&&b.priorLosses?.length)pending.push(`business-prior-loss-duplicate-input:${b.id}`);
  if(b.priorLosses?.length&&!b.priorLoss){
   if(net.d!==1n||net.n<0n)pending.push(`business-prior-loss-basis:${b.id}`);
   else{const result=preparePriorLossSeries2026(source,{businessId:b.id,kind:b.id===f.principalId?'principal':'secondary',reviewedNetBasis:{cents:safe(net.n),verified:true},losses:b.priorLosses});priorLossSeriesResults.push(result);pending.push(...result.pending);if(result.deduction)net=minus(net,parseExact(result.deduction));}
  }
  if(b.priorLoss&&!b.priorLosses?.length){
   const p=b.priorLoss;
   const expectedKind=b.id===f.principalId?'principal':'secondary';
   if(p.originYear===2020)pending.push('prior-loss-2020-current-evidence-required');
   else if(p.businessId!==b.id||p.incomeBusinessId!==b.id||p.kind!==expectedKind||net.d!==1n||net.n<0n||p.reviewedNetBasis.cents!==safe(net.n))pending.push(`business-prior-loss-basis:${b.id}`);
   else{
    const result=candidatePriorLoss2026(p);priorLossResults.push(result);pending.push(...result.pending);
    if(result.deduction)net=minus(net,parseExact(result.deduction));
   }
  }
  businesses.push({id:b.id,net:exact(net)});
  grossForReduction+=businessGross;
 }
 for(const bucket of workpaper.activities)if(!['salary','pension','ordinary-retirement'].includes(bucket.activity)&&!seenActivities.has(bucket.activity))pending.push(`business-unreviewed-activity:${bucket.activity}`);
 for(const debit of workpaper.deferredCosts)if(debit.treatment==='capital'&&!capitalUsed.has(debit.movementId))pending.push(`business-unassigned-capital:${debit.movementId}`);
 if(businesses.some(b=>b.net.denominator!=='1'))pending.push('business-official-rounding-needed');
 if(grossForReduction<0n)pending.push('business-negative-gross-basis-review');
 let losses:ReturnType<typeof candidateCurrentLosses2026>|null=null;
 let adjustedGrossCandidateCents:number|null=null;
 if(!pending.length&&businesses.length){
  losses=candidateCurrentLosses2026({year:2026,scopeReviewed:true,principalId:f.principalId,businesses:businesses.map(b=>({id:b.id,netCents:safe(BigInt(b.net.numerator)),verified:true})),salaryAndPension:{cents:safe(BigInt(workpaper.activities.find(b=>b.activity==='salary')?.grossCents??0)+BigInt(pensionTaxable)+BigInt(workpaper.activities.find(b=>b.activity==='ordinary-retirement')?.grossCents??0)),verified:true}});
  pending.push(...losses.pending);
  if(losses.businessIncomeCents!==null&&losses.salaryAndPensionCents!==null)adjustedGrossCandidateCents=safe(money(losses.businessIncomeCents)+money(losses.salaryAndPensionCents));
 }
 return {...candidateStatus,pending:[...new Set(pending)],businesses,inventoryResults,depreciationResults,priorLossResults,priorLossSeriesResults,losses,adjustedGrossCandidateCents,grossForReductionCents:pending.length?null:safe(grossForReduction)};
}
