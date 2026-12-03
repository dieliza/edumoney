import {money,safe,candidateStatus} from './pr-2026-exact';
import {PR_2026_BUSINESS_RULES} from './pr-2026-business-rules';
/** 1033.01(b)(1): two sole principal businesses form one principal group on a
 * joint return. For these two businesses without prior losses, absorption has
 * one destination: the positive business, never salaries/pensions. No ordering
 * election across secondary businesses or old loss vintages is inferred.
 */
export function coordinatePr2026PrincipalSpouseLoss(f:{year:number;solePrincipalBusinessesAndNoPriorLossesReviewed:boolean;people:{taxpayerId:string;businessId:string;netCents:number}[]}){
 const pending:string[]=[],owners=new Set<string>(),businesses=new Set<string>();
 if(f.year!==2026||!f.solePrincipalBusinessesAndNoPriorLossesReviewed||f.people.length!==2)pending.push('spouse-principal-loss-scope');
 for(const p of f.people){if(!p.taxpayerId.trim()||!p.businessId.trim()||owners.has(p.taxpayerId)||businesses.has(p.businessId)||!Number.isSafeInteger(p.netCents))pending.push('spouse-principal-loss-identity');owners.add(p.taxpayerId);businesses.add(p.businessId);}
 const base={...candidateStatus,ruleVersion:'PR-2026-spouse-principal-loss.1',pending,byTaxpayer:[] as {taxpayerId:string;businessId:string;businessIncomeCents:number;lossAbsorbedCents:number;unabsorbedOriginLossCents:number;originYear:number;expiresYear:number|null}[],businessIncomeCents:null as number|null};
 if(pending.length)return base;
 const profits=f.people.reduce((n,p)=>n+(p.netCents>0?money(p.netCents):0n),0n),losses=f.people.reduce((n,p)=>n+(p.netCents<0?-BigInt(p.netCents):0n),0n);
 const used=profits<losses?profits:losses;
 const byTaxpayer=f.people.map(p=>({taxpayerId:p.taxpayerId,businessId:p.businessId,businessIncomeCents:p.netCents>0?safe(money(p.netCents)-used):0,lossAbsorbedCents:p.netCents<0?safe(used):0,unabsorbedOriginLossCents:p.netCents<0?safe(-BigInt(p.netCents)-used):0,originYear:2026,expiresYear:p.netCents<0?2026+PR_2026_BUSINESS_RULES.losses.principalCarryYears:null}));
 return {...base,byTaxpayer,businessIncomeCents:safe(profits-used)};
}
