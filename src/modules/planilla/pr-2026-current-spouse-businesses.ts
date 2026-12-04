import {coordinatePr2026PrincipalSpouseLoss} from './pr-2026-principal-spouse-loss';
import {candidateStatus,money,safe} from './pr-2026-exact';
/** 1033.01(b)(1), 1033.02: first combine the two principal activities.
 * Secondary losses stay with their own activity. Extend only uniquely determined
 * current-year absorption, without inventing an ordering election or old losses. */
export function coordinatePr2026CurrentSpouseBusinesses(f:{year:number;noPriorLossesReviewed:boolean;ownCarryoversAlreadyReconciledReviewed?:boolean;people:{taxpayerId:string;principalId:string;businesses:{id:string;netCents:number}[]}[]}){
 const pending:string[]=[],owners=new Set<string>(),ids=new Set<string>();
 for(const p of f.people){
  if(!p.taxpayerId.trim()||owners.has(p.taxpayerId)||p.businesses.filter(b=>b.id===p.principalId).length!==1)pending.push('spouse-current-business-owner');owners.add(p.taxpayerId);
  for(const b of p.businesses){if(!b.id.trim()||ids.has(b.id)||!Number.isSafeInteger(b.netCents))pending.push('spouse-current-business-identity');ids.add(b.id);}
 }
 const base={...candidateStatus,ruleVersion:'PR-2026-spouse-current-businesses.1',pending,byBusiness:[] as {taxpayerId:string;businessId:string;principal:boolean;businessIncomeCents:number;lossAbsorbedCents:number;unabsorbedOriginLossCents:number;expiresYear:number|null}[],byTaxpayer:[] as {taxpayerId:string;businessId:string;businessIncomeCents:number;lossAbsorbedCents:number;unabsorbedOriginLossCents:number;originYear:number;expiresYear:number|null}[],businessIncomeCents:null as number|null};
 if(f.year!==2026||(!f.noPriorLossesReviewed&&!f.ownCarryoversAlreadyReconciledReviewed)||f.people.length!==2)pending.push('spouse-current-business-scope');
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 // CO attributes business income by owner. Do not assume which profitable
 // principal/secondary should absorb a partial loss when that choice changes
 // the columns. The single-principal grouping does not supply an ordering rule.
 const principalNets=f.people.map(p=>p.businesses.find(b=>b.id===p.principalId)!.netCents);
 const principalProfits=principalNets.reduce((n,v)=>n+(v>0?money(v):0n),0n),principalLosses=principalNets.reduce((n,v)=>n+(v<0?-BigInt(v):0n),0n);
 const secondaryProfits=f.people.reduce((n,p)=>n+p.businesses.filter(b=>b.id!==p.principalId&&b.netCents>0).reduce((sum,b)=>sum+money(b.netCents),0n),0n);
 if(principalProfits>0n&&secondaryProfits>0n&&principalLosses>0n&&principalLosses<principalProfits+secondaryProfits)return {...base,pending:['spouse-current-business-allocation-order-review']};
 const principals=coordinatePr2026PrincipalSpouseLoss({year:2026,solePrincipalBusinessesAndNoPriorLossesReviewed:true,people:f.people.map(p=>({taxpayerId:p.taxpayerId,businessId:p.principalId,netCents:p.businesses.find(b=>b.id===p.principalId)!.netCents}))});
 if(principals.pending.length)return {...base,pending:principals.pending};
 const byBusiness=f.people.flatMap(p=>p.businesses.map(b=>{const principal=b.id===p.principalId,r=principals.byTaxpayer.find(r=>r.taxpayerId===p.taxpayerId)!;return {taxpayerId:p.taxpayerId,businessId:b.id,principal,businessIncomeCents:principal?r.businessIncomeCents:Math.max(0,b.netCents),lossAbsorbedCents:principal?r.lossAbsorbedCents:0,unabsorbedOriginLossCents:principal?r.unabsorbedOriginLossCents:Math.max(0,-b.netCents),expiresYear:principal?r.expiresYear:null};}));
 const lossOrigins=byBusiness.filter(b=>b.principal&&b.unabsorbedOriginLossCents>0),destinations=byBusiness.filter(b=>!b.principal&&b.businessIncomeCents>0);
 const profits=destinations.reduce((n,b)=>n+money(b.businessIncomeCents),0n),loss=lossOrigins.reduce((n,b)=>n+money(b.unabsorbedOriginLossCents),0n);
 if(loss>0n&&profits>0n){
  // With several loss origins, even wiping every profit leaves the attribution
  // of future carryovers unresolved. Never choose an origin by array order.
  if(lossOrigins.length!==1||(destinations.length>1&&loss<profits))pending.push('spouse-current-business-allocation-order-review');
  else{
   const used=loss<profits?loss:profits;
   for(const destination of destinations)destination.businessIncomeCents=safe(money(destination.businessIncomeCents)-(used===profits?money(destination.businessIncomeCents):used));
   lossOrigins[0].lossAbsorbedCents=safe(money(lossOrigins[0].lossAbsorbedCents)+used);
   lossOrigins[0].unabsorbedOriginLossCents=safe(loss-used);
  }
 }
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 const byTaxpayer=f.people.map(p=>{const rows=byBusiness.filter(b=>b.taxpayerId===p.taxpayerId),principal=rows.find(b=>b.principal)!;return {taxpayerId:p.taxpayerId,businessId:p.principalId,businessIncomeCents:safe(rows.reduce((n,b)=>n+money(b.businessIncomeCents),0n)),lossAbsorbedCents:principal.lossAbsorbedCents,unabsorbedOriginLossCents:principal.unabsorbedOriginLossCents,originYear:2026,expiresYear:principal.expiresYear};});
 return {...base,byBusiness,byTaxpayer,businessIncomeCents:safe(byTaxpayer.reduce((n,p)=>n+money(p.businessIncomeCents),0n))};
}
