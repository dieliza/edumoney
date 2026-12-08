import {cents} from '../../core/money';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
export const PR_2026_CAPITAL_CARRY_RULES={id:'PR-2026-capital-carryovers.2',year:2026,code:PR_2026_CANDIDATE.code,sections:'1034.01(d)(3),(5),(6);1061.01(b)(1)',years:7,limitBps:9000} as const;
export type CapitalCarryover2026={id:string;ownerId:string;originYear:number;documentId:string;documentVersion:number;certificateLineId:string;unusedAtStart2026:ConfirmedMoney;ordinaryListedSecuritiesSevenYearRuleReviewed:boolean;filed2025ReturnAndCompleteInterveningUseReviewed:boolean;sameIndividualTaxpayerAndPrRuleReviewed:boolean;sameOrdinaryJointBalanceAndSpousesReviewed?:boolean;noOtherClaimOrSpecialRegimeReviewed:boolean};
export type CapitalCarryoverReview2026={carryoverFilingScope?:'individual'|'ordinary-joint-same-spouses';sameSpousesAndOrdinaryJointReturnsReviewed?:boolean;completeOpeningBalancesReviewed:boolean;oldestFirstAllocationReviewed:boolean;carryoverOrigins:CapitalCarryover2026[]};
export function prepareCapitalCarryovers2026(source:TaxSnapshot,review:CapitalCarryoverReview2026|undefined,current:{aggregateId:string|null;netGainCents:number;longTermGainCents:number},owners:readonly string[]=['a'],currentLines:{documentId:string;certificateLineId:string}[]=[],filing:{ordinaryJoint:boolean;separateColumns:boolean}={ordinaryJoint:false,separateColumns:false}){
 const joint=review?.carryoverFilingScope==='ordinary-joint-same-spouses',mode=review?.carryoverFilingScope??'individual';
 const pending:string[]=[],rows:{id:string;originYear:number;openingCents:number;appliedCents:number;remainingEligibleCents:number;expiredCents:number}[]=[],ids=new Set<string>(),years=new Set<number>(),lines=new Set<string>();
 const key=(documentId:string,line:string)=>{const d=source.documents.find(d=>d.id===documentId);return JSON.stringify([/^[a-f0-9]{64}$/i.test(d?.sha256??'')?d!.sha256.toLowerCase():documentId,line.trim()]);};
 const reserved=new Set(currentLines.map(r=>key(r.documentId,r.certificateLineId)));let pool=0n,expired=0n;
 const gain=money(current.netGainCents),long=money(current.longTermGainCents);
 if(long>gain)pending.push('capital-carry-current-net');
 if(review?.carryoverOrigins.length&&(source.year!==2026||!['individual','ordinary-joint-same-spouses'].includes(mode)||filing.separateColumns||(joint?(!filing.ordinaryJoint||owners.length!==2||new Set(owners).size!==2||review.sameSpousesAndOrdinaryJointReturnsReviewed!==true):owners.length!==1)||review.completeOpeningBalancesReviewed!==true||review.oldestFirstAllocationReviewed!==true))pending.push('capital-carry-scope');
 for(const r of review?.carryoverOrigins??[]){
  if(!r.id.trim()||ids.has(r.id)||years.has(r.originYear)||r.ownerId!==(joint?'shared':owners[0])||!Number.isSafeInteger(r.originYear)||r.originYear<2013||r.originYear>=2026||!r.certificateLineId.trim()||!r.unusedAtStart2026.verified||!r.ordinaryListedSecuritiesSevenYearRuleReviewed||!r.filed2025ReturnAndCompleteInterveningUseReviewed||(joint?(r.sameOrdinaryJointBalanceAndSpousesReviewed!==true||r.sameIndividualTaxpayerAndPrRuleReviewed===true):!r.sameIndividualTaxpayerAndPrRuleReviewed)||!r.noOtherClaimOrSpecialRegimeReviewed){pending.push('capital-carry-origin-and-opening-review');continue;}
  ids.add(r.id);years.add(r.originYear);const opening=money(r.unusedAtStart2026.cents),docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),d=docs[0],line=key(r.documentId,r.certificateLineId);
  if(opening===0n||docs.length!==1||d.version!==r.documentVersion||!['received','corrected'].includes(d.status)||source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)||lines.has(line)||reserved.has(line)){pending.push('capital-carry-current-document');continue;}lines.add(line);
  const ended=r.originYear+PR_2026_CAPITAL_CARRY_RULES.years<2026;if(ended)expired+=opening;else pool+=opening;
  rows.push({id:r.id,originYear:r.originYear,openingCents:safe(opening),appliedCents:0,remainingEligibleCents:ended?0:safe(opening),expiredCents:ended?safe(opening):0});
 }
 let allowed=pool;
 if(pool*10000n>gain*BigInt(PR_2026_CAPITAL_CARRY_RULES.limitBps)){
  const numerator=gain*BigInt(PR_2026_CAPITAL_CARRY_RULES.limitBps);if(numerator%10000n!==0n)pending.push('capital-carry-official-rounding');else allowed=numerator/10000n;
 }
 if(allowed>0n){const matches=source.movements.filter(m=>m.id===current.aggregateId&&!m.deletedAt),m=matches[0],views=source.reviewedCapitalIncomeViews?.filter(v=>v.movementId===current.aggregateId)??[],v=views[0];
  if(current.aggregateId!=='tax-only:pr-capital-net:2026'||matches.length!==1||m.kind!=='income'||m.amountCents!==0||m.grossCents!==current.netGainCents||m.withholdingCents!==0||views.length!==1||v.movementVersion!==m.version||v.gainCents!==current.netGainCents||(v.longTermGainCents??0)!==current.longTermGainCents||!source.documents.some(d=>d.id===v.documentId&&d.version===v.documentVersion&&['received','corrected'].includes(d.status)&&!d.deletedAt&&!source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)))pending.push('capital-carry-current-net');
 }
 if(pending.length)return {ruleVersion:PR_2026_CAPITAL_CARRY_RULES.id,pending:[...new Set(pending)],source,byOrigin:[],deductionCents:null,remainingEligibleCents:null,expiredCents:null,netGainCents:null,longTermGainCents:null};
 // Explicit elected allocation, not an invented statutory FIFO mandate.
 let left=allowed;for(const r of [...rows].sort((a,b)=>a.originYear-b.originYear||a.id.localeCompare(b.id))){if(r.expiredCents)continue;const used=left<BigInt(r.openingCents)?left:BigInt(r.openingCents);r.appliedCents=safe(used);r.remainingEligibleCents-=r.appliedCents;left-=used;}
 const net=safe(gain-allowed),short=gain-long,fromLong=allowed>short?allowed-short:0n,preferred=safe(long-fromLong);
 return {ruleVersion:PR_2026_CAPITAL_CARRY_RULES.id,pending,byOrigin:rows,deductionCents:safe(allowed),remainingEligibleCents:safe(pool-allowed),expiredCents:safe(expired),netGainCents:net,longTermGainCents:preferred,
 source:allowed>0n?{...source,movements:source.movements.map(m=>m.id===current.aggregateId?{...m,grossCents:cents(net)}:m),reviewedCapitalIncomeViews:source.reviewedCapitalIncomeViews?.map(v=>v.movementId===current.aggregateId?{...v,gainCents:net,longTermGainCents:preferred}:v)}:source};
}

/** Changing filing identity keeps amounts/documents but clears their eligibility
 * confirmations. It never reassigns a loss to a spouse automatically. */
export function changeCapitalCarryoverScope2026(review:CapitalCarryoverReview2026,scope:NonNullable<CapitalCarryoverReview2026['carryoverFilingScope']>):CapitalCarryoverReview2026{
 if((review.carryoverFilingScope??'individual')===scope)return {...review,carryoverFilingScope:scope};
 return {...review,carryoverFilingScope:scope,completeOpeningBalancesReviewed:false,sameSpousesAndOrdinaryJointReturnsReviewed:false,carryoverOrigins:review.carryoverOrigins.map(r=>({...r,ownerId:'',sameIndividualTaxpayerAndPrRuleReviewed:false,sameOrdinaryJointBalanceAndSpousesReviewed:false}))};
}
