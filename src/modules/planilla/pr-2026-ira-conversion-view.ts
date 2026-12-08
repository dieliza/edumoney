import {cents} from '../../core/money';
import type {TaxSnapshot} from '../tax/types';
import type {ActivityAssignment} from './pr-2026-annex-workpaper';
import {reviewDirectIraConversions2026,type DirectIraConversion2026} from './pr-2026-ira-conversions';
import {safe} from './pr-2026-exact';
export function projectDirectIraConversions2026(source:TaxSnapshot,rows:DirectIraConversion2026[],owners:readonly string[]=['a']){
 const review=reviewDirectIraConversions2026(source,rows,owners),pending=[...review.pending];
 const movements:TaxSnapshot['movements']=[],entries:TaxSnapshot['entries']=[],views:NonNullable<TaxSnapshot['reviewedIraIncomeViews']>=[],assignments:ActivityAssignment[]=[];
 const incomeOwners:{movementId:string;movementVersion:number;documentId:string;documentVersion:number;certificateLineId:string;kind:'ordinary-retirement';ownerId:string;taxableAgi:{cents:number;verified:boolean};taxYearNatureAndNoPreferentialRateReviewed:boolean}[]=[];
 for(const r of review.reviewed){
  const id='tax-only:pr-ira-conversion:'+r.contributionId;
  if(source.movements.some(m=>m.id===id)||source.entries.some(e=>e.movementId===id)){pending.push('IRA-conversion-separate-income');continue;}
  movements.push({id,kind:'income',amountCents:cents(0),grossCents:cents(r.taxableCents),withholdingCents:cents(0),date:r.date,version:r.contributionVersion,deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,idempotencyKey:id,currency:'USD',description:'Conversión IRA · vista contributiva sin efectivo nuevo',categoryId:null,paymentMethod:'bank',taxReview:true,useKind:'personal',createdAt:r.date,updatedAt:r.date});
  entries.push({id,year:2026,movementId:id,documentId:r.documentId,classification:'other_income',useKind:'personal',businessBps:null,status:'received',notes:'Reconocimiento contributivo de conversión; no ingreso financiero nuevo.',sourceVersion:r.contributionVersion,version:1});
  views.push({movementId:id,movementVersion:r.contributionVersion,documentId:r.documentId,documentVersion:r.documentVersion,grossCents:r.grossCents,taxableCents:r.taxableCents,withheldCents:0});
  assignments.push({movementId:id,movementVersion:r.contributionVersion,activity:'ordinary-retirement'});
  incomeOwners.push({movementId:id,movementVersion:r.contributionVersion,documentId:r.documentId,documentVersion:r.documentVersion,certificateLineId:r.certificateLineId,kind:'ordinary-retirement',ownerId:r.taxpayerId,taxableAgi:{cents:r.taxableCents,verified:true},taxYearNatureAndNoPreferentialRateReviewed:true});
 }
 const ok=!pending.length,ids=new Set(review.excludedContributionIds),withdrawals=new Set(review.excludedWithdrawalIds);
 return {...review,pending:[...new Set(pending)],source:ok&&rows.length&&source.ira?{...source,movements:[...source.movements,...movements],entries:[...source.entries,...entries],reviewedIraIncomeViews:[...(source.reviewedIraIncomeViews??[]),...views],ira:{...source.ira,withdrawals:source.ira.withdrawals.filter(w=>!withdrawals.has(w.id)),contributions:source.ira.contributions.filter(c=>!ids.has(c.id))}}:source,assignments:ok?assignments:[],incomeOwners:ok?incomeOwners:[],convertedBaseCents:ok?safe(review.reviewed.reduce((n,r)=>n+BigInt(r.baseCents),0n)):null};
}
