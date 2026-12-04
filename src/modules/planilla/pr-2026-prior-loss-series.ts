import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {candidatePriorLoss2026} from './pr-2026-business-adjustments';
import {candidateStatus,rational,exact,parseExact,minimum,minus,plus,money} from './pr-2026-exact';
export type PriorLossYear2026=Omit<Parameters<typeof candidatePriorLoss2026>[0],'reviewedNetBasis'>&{reviewedNetBasis?:ConfirmedMoney;documentId:string;documentVersion:number;certificateLineId:string;interveningYearsAndAdjustmentsReviewed:boolean;ordinaryNoSpecialReliefReviewed:boolean};
/** Post-2020 ordinary vintages and verified COVID-2020 principal residual of ONE activity.
 * One ordinary annual cap; oldest first. No pre-2020 or principal-group allocation, salary
 * offset, financial posting or automatic rewrite of next year's loss history. */
export function preparePriorLossSeries2026(source:TaxSnapshot|undefined,f:{businessId:string;kind:'principal'|'secondary';reviewedNetBasis:ConfirmedMoney;losses:PriorLossYear2026[]}){
 const pending:string[]=[],years=new Set<number>(),lines=new Set<string>();
 const base={...candidateStatus,businessId:f.businessId,pending,deduction:null as ReturnType<typeof exact>|null,byYear:[] as {originYear:number;documentId:string;deduction:ReturnType<typeof exact>;remaining:ReturnType<typeof exact>;expiresYear:number|null}[]};
 if(!source||source.year!==2026||!f.businessId.trim()||!f.reviewedNetBasis.verified||!f.losses.length||f.losses.length>6)pending.push('prior-loss-series-source-and-scope');
 const prepared=f.losses.map(row=>{
  const key=JSON.stringify([row.documentId,row.certificateLineId]),docs=source?.documents.filter(d=>d.id===row.documentId&&!d.deletedAt)??[];
  if(years.has(row.originYear)||lines.has(key)||!row.certificateLineId.trim()||!row.interveningYearsAndAdjustmentsReviewed||!(row.originYear===2020?row.covid2020:row.ordinaryNoSpecialReliefReviewed)||row.businessId!==f.businessId||row.incomeBusinessId!==f.businessId||row.kind!==f.kind||row.reviewedNetBasis&&(!row.reviewedNetBasis.verified||row.reviewedNetBasis.cents!==f.reviewedNetBasis.cents))pending.push('prior-loss-series-identity-history');
  years.add(row.originYear);lines.add(key);
  if(docs.length!==1||docs[0].version!==row.documentVersion||source?.documents.some(d=>d.supersedesId===row.documentId&&!d.deletedAt))pending.push('prior-loss-series-current-evidence');
  const result=candidatePriorLoss2026({...row,reviewedNetBasis:f.reviewedNetBasis});pending.push(...result.pending);return {row,result};
 }).sort((a,b)=>a.row.originYear-b.row.originYear);
 if(pending.length)return {...base,pending:[...new Set(pending)]};
 // Verified 2020 COVID residual precedes post-2020 vintages. Its historical
 // review explicitly excludes remaining pre-2020 losses and includes carryback
 // use. This is not a new 2018/2019 refund claim or a generic 2020 exemption.
 let total=rational(0n),basis=rational(money(f.reviewedNetBasis.cents));
 const byYear:typeof base.byYear=[];
 const covid=prepared.find(p=>p.row.originYear===2020);
 if(covid){const deduction=parseExact(covid.result.deduction!);basis=minus(basis,deduction);total=plus(total,deduction);byYear.push({originYear:2020,documentId:covid.row.documentId,deduction:exact(deduction),remaining:covid.result.remaining!,expiresYear:covid.result.expiresYear});}
 // The ordinary statutory cap applies ONCE to the income remaining after 2020.
 // Keep exact fractions without rounding the residual into a financial cent.
 const ordinary=prepared.filter(p=>p.row.originYear!==2020);
 const reference=ordinary.length?candidatePriorLoss2026({...ordinary[0].row,reviewedNetBasis:f.reviewedNetBasis,original:f.reviewedNetBasis,previouslyUsed:{cents:0,verified:true},adjustments:{cents:0,verified:true}}):null;
 if(reference&&(reference.pending.length||!reference.deduction))return {...base,pending:['prior-loss-series-cap-review']};
 // Existing engine gives the cap on the original basis. Scale it exactly by
 // the residual; the zero basis cannot create a deduction.
 const fullBasis=money(f.reviewedNetBasis.cents);
 const cap=reference?parseExact(reference.deduction!):rational(0n);
 let budget=fullBasis>0n?rational(cap.n*basis.n,cap.d*basis.d*fullBasis):rational(0n);
 for(const {row,result} of ordinary){const available=rational(money(row.original.cents)-money(row.previouslyUsed.cents)-money(row.adjustments.cents)),deduction=minimum(available,budget);budget=minus(budget,deduction);total=plus(total,deduction);byYear.push({originYear:row.originYear,documentId:row.documentId,deduction:exact(deduction),remaining:exact(minus(available,deduction)),expiresYear:result.expiresYear});}
 return {...base,deduction:exact(total),byYear};
}
