import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';
export type ResidenceConstructionCostLine2026={id:string;documentId:string;documentVersion:number;certificateLineId:string;kind:'land'|'construction'|'reconstruction'|'capital-improvement';incurredOn:string;paidOn:string;capitalCost:ConfirmedMoney;capitalizationAndNoOtherDeductionReviewed:boolean};
export type ResidenceConstructionCostReview2026={soleOwnerOrdinaryPrConstructionReviewed:boolean;allCapitalCostsInWindowNoPriorBasisReviewed:boolean;allAmountsActualNoEstimatesReviewed:boolean;noSeparateExpenseOrOtherPropertyClaimReviewed:boolean;costs:ResidenceConstructionCostLine2026[]};
export function residenceConstructionLineTemplate2026(id:string):ResidenceConstructionCostLine2026{return {id,documentId:'',documentVersion:0,certificateLineId:'',kind:'construction',incurredOn:'',paidOn:'',capitalCost:{cents:0,verified:false},capitalizationAndNoOtherDeductionReviewed:false};}
export function residenceConstructionTemplate2026():ResidenceConstructionCostReview2026{return {soleOwnerOrdinaryPrConstructionReviewed:false,allCapitalCostsInWindowNoPriorBasisReviewed:false,allAmountsActualNoEstimatesReviewed:false,noSeparateExpenseOrOtherPropertyClaimReviewed:false,costs:[]};}
export function resetResidenceConstructionReview2026(p:ResidenceConstructionCostReview2026):ResidenceConstructionCostReview2026{return {...residenceConstructionTemplate2026(),costs:p.costs.map(c=>({...c,capitalCost:{...c.capitalCost,verified:false},capitalizationAndNoOtherDeductionReviewed:false}))};}
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** 1034.04(m)(2)(D): actual capital costs within the replacement window.
 * This subset excludes preexisting/outside-window basis, gifts and mixed use.
 * The existing gain-deferral formula receives the same verified total. */
export function verifyResidenceConstructionCost2026(source:TaxSnapshot,p:ResidenceConstructionCostReview2026,c:{start:string;end:string;reviewedThroughDate:string;landAcquiredOn:string;fullCapitalCostCents:number}){
 const pending:string[]=[],ids=new Set<string>(),lines=new Set<string>(),paidByMovement=new Map<string,bigint>();let total=0n,land=0;
 if(source.year!==2026||!date(c.start)||!date(c.end)||!date(c.reviewedThroughDate)||!date(c.landAcquiredOn)||p.soleOwnerOrdinaryPrConstructionReviewed!==true||p.allCapitalCostsInWindowNoPriorBasisReviewed!==true||p.allAmountsActualNoEstimatesReviewed!==true||p.noSeparateExpenseOrOtherPropertyClaimReviewed!==true||!p.costs.length)pending.push('capital-home-construction-scope');
 for(const r of p.costs){
  const ds=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),d=ds[0];
  if(!r.id.trim()||ids.has(r.id)||!r.certificateLineId.trim()||ds.length!==1||d.version!==r.documentVersion||!['received','corrected'].includes(d.status)||source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)){pending.push('capital-home-construction-current-evidence');continue;}
  ids.add(r.id);const key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id,r.certificateLineId.trim()]);if(lines.has(key)){pending.push('capital-home-construction-duplicate');continue;}lines.add(key);
  if(!['land','construction','reconstruction','capital-improvement'].includes(r.kind)||r.capitalizationAndNoOtherDeductionReviewed!==true||!r.capitalCost.verified||!date(r.incurredOn)||!date(r.paidOn)||r.incurredOn<c.start||r.incurredOn>c.end||r.incurredOn<c.landAcquiredOn||r.paidOn<r.incurredOn||r.paidOn>c.end||r.paidOn>c.reviewedThroughDate||r.kind==='land'&&r.incurredOn!==c.landAcquiredOn){pending.push('capital-home-construction-dates-and-cost');continue;}
  try{const cost=money(r.capitalCost.cents);if(cost===0n){pending.push('capital-home-construction-zero-cost');continue;}
   if(source.entries.some(e=>e.documentId===d.id&&e.classification==='expense_review'&&['business','mixed'].includes(e.useKind)&&['received','corrected'].includes(e.status))){pending.push('capital-home-construction-business-double-use');continue;}
   if(source.statements.some(s=>s.documentId===d.id&&s.year===2026&&['received','corrected'].includes(s.status)&&source.links.some(l=>l.statementId===s.id&&source.movements.some(m=>m.id===l.movementId&&!m.deletedAt&&m.kind==='income')))){pending.push('capital-home-construction-income-linked');continue;}
   if(d.movementId){const ms=source.movements.filter(m=>m.id===d.movementId&&!m.deletedAt),m=ms[0];if(ms.length!==1||!['expense','debt_payment','transfer'].includes(m.kind)||m.date!==r.paidOn){pending.push('capital-home-construction-payment-evidence');continue;}const used=(paidByMovement.get(m.id)??0n)+cost;paidByMovement.set(m.id,used);if(used>money(m.amountCents)){pending.push('capital-home-construction-payment-total');continue;}}
   total+=cost;if(r.kind==='land')land++;
  }catch{pending.push('capital-home-construction-invalid-cost');}
 }
 try{if(land!==1||total!==money(c.fullCapitalCostCents)||total===0n)pending.push('capital-home-construction-complete-total');}catch{pending.push('capital-home-construction-invalid-total');}
 return {pending:[...new Set(pending)],qualifiedCostCents:pending.length?null:safe(total),financialWrites:false as const};
}
