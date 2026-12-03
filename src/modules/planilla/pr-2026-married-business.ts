import type {TaxSnapshot} from '../tax/types';
import {preparePr2026AnnexWorkpaper,type ActivityAssignment} from './pr-2026-annex-workpaper';
import {preparePr2026BusinessAdjustments,type BusinessAdjustmentFacts} from './pr-2026-business-workpaper';
import {candidateStatus,money,safe} from './pr-2026-exact';

/** Sole-owner ordinary K/M sources only. Ownership is explicit, never inferred from
 * account names, movement order or the spouse with the highest income.
 */
export type MarriedBusinessFacts={
 year:number;filers:[string,string];completeSoleOwnerSourcesAndNoSpecialAllocationReviewed:boolean;
 people:{filerId:string;adjustments:BusinessAdjustmentFacts}[];
 movements:{movementId:string;movementVersion:number;businessId:string;filerId:string;ownershipReviewed:boolean}[];
};
export function preparePr2026MarriedBusinesses(source:TaxSnapshot,assignments:ActivityAssignment[],answers:Parameters<typeof preparePr2026AnnexWorkpaper>[2],f:MarriedBusinessFacts){
 const household=preparePr2026AnnexWorkpaper(source,assignments,answers),pending=[...household.pending];
 const filers=new Set(f.filers),people=new Set<string>(),businessIds=new Set<string>(),assetIds=new Set<string>(),movementIds=new Set<string>();
 const byFiler:{filerId:string;result:ReturnType<typeof preparePr2026BusinessAdjustments>;movementIds:string[]}[]=[];
 if(f.year!==2026||filers.size!==2||f.filers.some(id=>!id.trim())||!f.people.length||!f.completeSoleOwnerSourcesAndNoSpecialAllocationReviewed)pending.push('married-business-scope');
 if(household.activities.some(b=>!['salary','K','M'].includes(b.activity)))pending.push('married-business-activity-scope');
 for(const p of f.people){
  if(!filers.has(p.filerId)||people.has(p.filerId)||!p.adjustments.businesses.length||p.adjustments.qualifyingPensionTaxable)pending.push('married-business-person');
  people.add(p.filerId);
  for(const b of p.adjustments.businesses){
   if(businessIds.has(b.id))pending.push('married-business-duplicate-source');businessIds.add(b.id);
   for(const a of b.assets){if(assetIds.has(a.facts.id))pending.push('married-business-duplicate-asset');assetIds.add(a.facts.id);}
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
  if(assignments.some(a=>a.movementId===m.id&&['K','M'].includes(a.activity))&&!movementIds.has(m.id))pending.push('married-business-incomplete-movements');
 }
 // Reconciliation runs on the complete source above. A certificate spanning spouses
 // is not duplicated as income or spuriously re-reconciled against only half its links.
 if(!pending.length)for(const p of f.people){
  const ids=new Set(f.movements.filter(r=>r.filerId===p.filerId).map(r=>r.movementId));
  const subset={...source,movements:source.movements.filter(m=>ids.has(m.id)),statements:[],links:[]};
  const result=preparePr2026BusinessAdjustments(preparePr2026AnnexWorkpaper(subset,assignments.filter(a=>ids.has(a.movementId)),answers),p.adjustments);
  pending.push(...result.pending);byFiler.push({filerId:p.filerId,result,movementIds:[...ids]});
 }
 // Section 1033.01(b)(1) combines spouses' principal businesses on a joint
 // return. Per-owner attribution alone does not resolve current/prior loss coordination.
 if(f.people.length>1&&byFiler.some(p=>p.result.businesses.some(b=>BigInt(b.net.numerator)<0n)||f.people.find(o=>o.filerId===p.filerId)?.adjustments.businesses.some(b=>b.priorLoss)))pending.push('married-business-cross-spouse-loss-coordination-review');
 const sum=(key:'adjustedGrossCandidateCents'|'grossForReductionCents')=>safe(byFiler.reduce((n,p)=>n+money(p.result[key]!),BigInt(household.activities.find(a=>a.activity==='salary')?.grossCents??0)));
 return {...candidateStatus,pending:[...new Set(pending)],byFiler,
  businesses:byFiler.flatMap(p=>p.result.businesses),inventoryResults:byFiler.flatMap(p=>p.result.inventoryResults),depreciationResults:byFiler.flatMap(p=>p.result.depreciationResults),priorLossResults:byFiler.flatMap(p=>p.result.priorLossResults),losses:null,
  adjustedGrossCandidateCents:pending.length?null:sum('adjustedGrossCandidateCents'),grossForReductionCents:pending.length?null:sum('grossForReductionCents')};
}
