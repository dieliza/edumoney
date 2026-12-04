import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {candidatePriorLoss2026} from './pr-2026-business-adjustments';
import {candidateStatus,rational,exact,parseExact,minimum,minus,plus,money} from './pr-2026-exact';
export type PriorLossYear2026=Omit<Parameters<typeof candidatePriorLoss2026>[0],'reviewedNetBasis'>&{reviewedNetBasis?:ConfirmedMoney;documentId:string;documentVersion:number;certificateLineId:string;interveningYearsAndAdjustmentsReviewed:boolean;ordinaryNoSpecialReliefReviewed:boolean};
/** Post-2020 ordinary vintages of ONE activity. One annual cap, not 90% once
 * per row; oldest first. No 2020 relief, principal-group allocation, salary
 * offset, financial posting or automatic rewrite of next year's loss history. */
export function preparePriorLossSeries2026(source:TaxSnapshot|undefined,f:{businessId:string;kind:'principal'|'secondary';reviewedNetBasis:ConfirmedMoney;losses:PriorLossYear2026[]}){
 const pending:string[]=[],years=new Set<number>(),lines=new Set<string>();
 const base={...candidateStatus,businessId:f.businessId,pending,deduction:null as ReturnType<typeof exact>|null,byYear:[] as {originYear:number;documentId:string;deduction:ReturnType<typeof exact>;remaining:ReturnType<typeof exact>;expiresYear:number|null}[]};
 if(!source||source.year!==2026||!f.businessId.trim()||!f.reviewedNetBasis.verified||!f.losses.length||f.losses.length>5)pending.push('prior-loss-series-source-and-scope');
 const prepared=f.losses.map(row=>{
  const key=JSON.stringify([row.documentId,row.certificateLineId]),docs=source?.documents.filter(d=>d.id===row.documentId&&!d.deletedAt)??[];
  if(years.has(row.originYear)||lines.has(key)||!row.certificateLineId.trim()||!row.interveningYearsAndAdjustmentsReviewed||!row.ordinaryNoSpecialReliefReviewed||row.businessId!==f.businessId||row.incomeBusinessId!==f.businessId||row.kind!==f.kind||row.reviewedNetBasis&&(!row.reviewedNetBasis.verified||row.reviewedNetBasis.cents!==f.reviewedNetBasis.cents))pending.push('prior-loss-series-identity-history');
  years.add(row.originYear);lines.add(key);
  if(docs.length!==1||docs[0].version!==row.documentVersion||source?.documents.some(d=>d.supersedesId===row.documentId&&!d.deletedAt))pending.push('prior-loss-series-current-evidence');
  const result=candidatePriorLoss2026({...row,reviewedNetBasis:f.reviewedNetBasis});pending.push(...result.pending);return {row,result};
 }).sort((a,b)=>a.row.originYear-b.row.originYear);
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 // Obtain the statutory cap from the existing engine with a fully available
 // reference amount. This prevents copying its percentage into the UI/adapter.
 const reference=candidatePriorLoss2026({...prepared[0].row,reviewedNetBasis:f.reviewedNetBasis,original:f.reviewedNetBasis,previouslyUsed:{cents:0,verified:true},adjustments:{cents:0,verified:true}});
 if(reference.pending.length||!reference.deduction)return {...base,pending:['prior-loss-series-cap-review']};
 let budget=parseExact(reference.deduction),total=rational(0n);
 const byYear=prepared.map(({row,result})=>{const available=rational(money(row.original.cents)-money(row.previouslyUsed.cents)-money(row.adjustments.cents)),deduction=minimum(available,budget);budget=minus(budget,deduction);total=plus(total,deduction);return {originYear:row.originYear,documentId:row.documentId,deduction:exact(deduction),remaining:exact(minus(available,deduction)),expiresYear:result.expiresYear};});
 return {...base,deduction:exact(total),byYear};
}
