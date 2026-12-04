import {coordinatePr2026CurrentSpouseBusinesses} from './pr-2026-current-spouse-businesses';
import type {TaxSnapshot} from '../tax/types';
import {preparePr2026AnnexWorkpaper,type ActivityAssignment} from './pr-2026-annex-workpaper';
import {preparePr2026BusinessAdjustments,type BusinessAdjustmentFacts} from './pr-2026-business-workpaper';
import {candidateStatus,money,safe} from './pr-2026-exact';

/** Sole-owner ordinary K/M and reviewed taxable N sources. Ownership is explicit, never inferred from
 * account names, movement order or the spouse with the highest income.
 */
export type MarriedBusinessFacts={
 year:number;filers:[string,string];filingMode?:'optional-joint'|'separate';completeSoleOwnerSourcesAndNoSpecialAllocationReviewed:boolean;
 people:{filerId:string;adjustments:BusinessAdjustmentFacts}[];
 movements:{movementId:string;movementVersion:number;businessId:string;filerId:string;ownershipReviewed:boolean}[];
};
export function preparePr2026MarriedBusinesses(source:TaxSnapshot,assignments:ActivityAssignment[],answers:Parameters<typeof preparePr2026AnnexWorkpaper>[2],f:MarriedBusinessFacts){
 const carScheduleLines=new Set<string>();
 const household=preparePr2026AnnexWorkpaper(source,assignments,answers),pending=[...household.pending];
 const filers=new Set(f.filers),people=new Set<string>(),businessIds=new Set<string>(),assetIds=new Set<string>(),movementIds=new Set<string>(),priorEvidence=new Set<string>();
 const byFiler:{filerId:string;result:ReturnType<typeof preparePr2026BusinessAdjustments>;movementIds:string[]}[]=[];
 if((f.filingMode!==undefined&&!['optional-joint','separate'].includes(f.filingMode))||f.year!==2026||filers.size!==2||f.filers.some(id=>!id.trim())||!f.people.length||!f.completeSoleOwnerSourcesAndNoSpecialAllocationReviewed)pending.push('married-business-scope');
 if(household.activities.some(b=>!['salary','pension','ordinary-retirement','K','M','N'].includes(b.activity)))pending.push('married-business-activity-scope');
 for(const p of f.people){
  if(!filers.has(p.filerId)||people.has(p.filerId)||!p.adjustments.businesses.length||p.adjustments.qualifyingPensionTaxable)pending.push('married-business-person');
  people.add(p.filerId);
  for(const b of p.adjustments.businesses){
   if(businessIds.has(b.id))pending.push('married-business-duplicate-source');businessIds.add(b.id);
   for(const row of b.priorLosses??[]){const key=JSON.stringify([row.documentId,row.certificateLineId]);if(priorEvidence.has(key))pending.push('married-business-prior-loss-evidence-reuse');priorEvidence.add(key);}
   for(const a of b.assets){if(a.facts.automobileReview){const r=a.facts.automobileReview,key=JSON.stringify([r.documentId,r.certificateLineId]);if(carScheduleLines.has(key))pending.push('asset-automobile-evidence-reuse');carScheduleLines.add(key);}if(assetIds.has(a.facts.id))pending.push('married-business-duplicate-asset');assetIds.add(a.facts.id);}
  }
 }
 for(const row of f.movements){
  const m=source.movements.filter(m=>m.id===row.movementId&&!m.deletedAt&&m.date.startsWith('2026-')&&['income','expense'].includes(m.kind));
  const a=assignments.filter(a=>a.movementId===row.movementId);
  const owner=f.people.filter(p=>p.filerId===row.filerId);
  const b=owner[0]?.adjustments.businesses.filter(b=>b.id===row.businessId)??[];
  if(movementIds.has(row.movementId)||m.length!==1||m[0].version!==row.movementVersion||!row.ownershipReviewed||!filers.has(row.filerId)||owner.length!==1||b.length!==1||a.length!==1||a[0].movementVersion!==row.movementVersion||a[0].activity!==b[0].activity)pending.push('married-business-movement-owner');
  movementIds.add(row.movementId);
 }
 for(const m of source.movements){
  if(m.deletedAt||!m.date.startsWith('2026-')||!['income','expense'].includes(m.kind))continue;
  if(assignments.some(a=>a.movementId===m.id&&['K','M','N'].includes(a.activity))&&!movementIds.has(m.id))pending.push('married-business-incomplete-movements');
 }
 // Reconciliation runs on the complete source above. A certificate spanning spouses
 // is not duplicated as income or spuriously re-reconciled against only half its links.
 if(!pending.length)for(const p of f.people){
  const ids=new Set(f.movements.filter(r=>r.filerId===p.filerId).map(r=>r.movementId));
  const subset={...source,movements:source.movements.filter(m=>ids.has(m.id)),statements:[],links:[]};
  const result=preparePr2026BusinessAdjustments(preparePr2026AnnexWorkpaper(subset,assignments.filter(a=>ids.has(a.movementId)),answers),p.adjustments,source);
  pending.push(...result.pending);byFiler.push({filerId:p.filerId,result,movementIds:[...ids]});
 }
 let currentLossCoordination:ReturnType<typeof coordinatePr2026CurrentSpouseBusinesses>|null=null;
 const hasLoss=byFiler.some(p=>p.result.businesses.some(b=>BigInt(b.net.numerator)<0n));
 const hasPriorLoss=f.people.some(p=>p.adjustments.businesses.some(b=>b.priorLoss||b.priorLosses?.length));
 const hasPrincipalPrior=f.people.some(p=>p.adjustments.businesses.some(b=>b.id===p.adjustments.principalId&&(b.priorLoss||b.priorLosses?.length)));
 const hasPrincipalLoss=byFiler.some(p=>p.result.businesses.some(b=>b.id===f.people.find(person=>person.filerId===p.filerId)?.adjustments.principalId&&BigInt(b.net.numerator)<0n));
 const principalPriorOwners=f.people.filter(p=>p.adjustments.businesses.some(b=>b.id===p.adjustments.principalId&&(b.priorLoss||b.priorLosses?.length)));
 const uniquePriorPrincipal=principalPriorOwners.length===1?principalPriorOwners[0].adjustments.principalId:null;
 const principalPriorIsUnambiguous=uniquePriorPrincipal!==null&&!hasPrincipalLoss&&byFiler.every(p=>p.result.businesses.every(b=>b.id===uniquePriorPrincipal||BigInt(b.net.numerator)<=0n));

 if(f.filingMode!=='separate'&&f.people.length>1&&(hasLoss||hasPriorLoss)){
  if(f.filingMode!=='optional-joint'||hasPrincipalPrior&&!principalPriorIsUnambiguous||hasPriorLoss&&hasPrincipalLoss||pending.length)pending.push('married-business-cross-spouse-loss-coordination-review');
  else{
   currentLossCoordination=coordinatePr2026CurrentSpouseBusinesses({year:2026,noPriorLossesReviewed:!hasPriorLoss,ownCarryoversAlreadyReconciledReviewed:hasPriorLoss&&!hasPrincipalLoss&&(!hasPrincipalPrior||principalPriorIsUnambiguous),people:byFiler.map(p=>({taxpayerId:p.filerId,principalId:f.people.find(person=>person.filerId===p.filerId)!.adjustments.principalId,businesses:p.result.businesses.map(b=>({id:b.id,netCents:safe(BigInt(b.net.numerator))}))}))});
   pending.push(...currentLossCoordination.pending);
   for(const p of byFiler){const row=currentLossCoordination.byTaxpayer.find(r=>r.taxpayerId===p.filerId);if(!row)continue;
    p.result.adjustedGrossCandidateCents=row.businessIncomeCents;
    if(p.result.losses){p.result.losses={...p.result.losses,businessIncomeCents:row.businessIncomeCents,principalLossUsedCents:row.lossAbsorbedCents,carryforward:currentLossCoordination.byBusiness.filter(b=>b.taxpayerId===p.filerId&&b.unabsorbedOriginLossCents>0).map(b=>({businessId:b.businessId,cents:b.unabsorbedOriginLossCents,kind:b.principal?'principal' as const:'secondary' as const,expiresYear:b.expiresYear}))};}
   }
  }
 }
 const sum=(key:'adjustedGrossCandidateCents'|'grossForReductionCents')=>safe(byFiler.reduce((n,p)=>n+money(p.result[key]!),BigInt(household.activities.find(a=>a.activity==='salary')?.grossCents??0)+BigInt(household.activities.find(a=>a.activity==='ordinary-retirement')?.grossCents??0)));
 return {...candidateStatus,pending:[...new Set(pending)],byFiler,currentLossCoordination,
  businesses:byFiler.flatMap(p=>p.result.businesses),inventoryResults:byFiler.flatMap(p=>p.result.inventoryResults),depreciationResults:byFiler.flatMap(p=>p.result.depreciationResults),priorLossResults:byFiler.flatMap(p=>p.result.priorLossResults),priorLossSeriesResults:byFiler.flatMap(p=>p.result.priorLossSeriesResults),losses:null,
  adjustedGrossCandidateCents:pending.length?null:sum('adjustedGrossCandidateCents'),grossForReductionCents:pending.length?null:sum('grossForReductionCents')};
}
