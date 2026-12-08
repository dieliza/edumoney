import type {TaxSnapshot} from '../tax/types';
import {reconcileCapitalShort2026,type CapitalShortReview2026} from './pr-2026-capital-short';
import type {IraHomeDisposition2026,IraHomeDeferral2026} from './pr-2026-ira-home-deferrals';
export type IraHomePropertyGainTreatment2026='external-zero-review'|'linked-capital-review';
export type IraHomeCapitalLink2026={tradeId:string;propertyIdentityDatesOwnerAndGainReviewed:boolean};
export type IraHomeCapitalContext2026={pending:string[];sales:{tradeId:string;propertyRef:string;ownerId:string;acquiredOn:string;purchaseDocumentId:string;purchaseDocumentVersion:number;soldOn:string;documentId:string;documentVersion:number;financialMovementId:string|null;iraReinvestmentUnsupported?:boolean;gainCents:number}[]};
const identity=(s:string)=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
/** Recompute from the original source, not a caller-entered gain or annual net.
 * The capital engine alone validates basis, exclusions and financial reconciliation. */
export function prepareIraHomeCapitalContext2026(source:TaxSnapshot,facts:CapitalShortReview2026|undefined,owners:readonly string[],allowShared=false,splitSpouses=false):IraHomeCapitalContext2026{
 if(!facts)return {pending:['IRA-home-capital-missing-review'],sales:[]};
 const result=reconcileCapitalShort2026(source,facts,owners,allowShared,splitSpouses);
 if(result.pending.length)return {pending:['IRA-home-capital-current-review'],sales:[]};
 const sales:IraHomeCapitalContext2026['sales']=[];
 for(const trade of facts.trades){if(trade.capitalAssetKind!=='pr-principal-residence')continue;
  const movementId=trade.existingIncomeMovementId??'tax-only:pr-capital-short:'+trade.id;
  const views=result.source.reviewedCapitalIncomeViews?.filter(v=>v.movementId===movementId&&v.documentId===trade.documentId&&v.documentVersion===trade.documentVersion)??[];
  if(views.length!==1||views[0].realizedGainCents===undefined||views[0].realizedGainCents<0)return {pending:['IRA-home-capital-sale-view'],sales:[]};
  sales.push({iraReinvestmentUnsupported:['no-election-actual-reinvestment','partial-actual-reinvestment'].includes(trade.principalResidenceReview?.residenceExclusionTreatment??'full'),tradeId:trade.id,propertyRef:trade.assetRef,ownerId:trade.ownerId,acquiredOn:trade.acquiredOn,purchaseDocumentId:trade.principalResidenceReview!.purchaseDocumentId,purchaseDocumentVersion:trade.principalResidenceReview!.purchaseDocumentVersion,soldOn:trade.soldOn,documentId:trade.documentId,documentVersion:trade.documentVersion,financialMovementId:trade.existingIncomeMovementId,gainCents:views[0].realizedGainCents});
 }
 return {pending:[],sales};
}
export function verifyIraHomeCapitalLink2026(sale:IraHomeDisposition2026,propertyRef:string,ownerId:string,context?:IraHomeCapitalContext2026,acquisition?:Pick<IraHomeDeferral2026,'purpose'|'paidDate'|'deedDocumentId'|'deedDocumentVersion'>){
 const mode=sale.propertyGainTreatment??'external-zero-review',link=sale.propertyCapitalReview;
 if(mode==='external-zero-review'){const overlap=context?.sales.some(s=>identity(s.propertyRef)===identity(propertyRef)||s.documentId===sale.documentId);return {pending:link||sale.certifiedTaxablePropertyGain.cents!==0||overlap?['IRA-home-disposition-taxable-property-gain']:context?.pending.length?context.pending:[],financialMovementId:null};}
 if(mode!=='linked-capital-review'||!link||link.propertyIdentityDatesOwnerAndGainReviewed!==true||context?.pending.length||!context)return {pending:['IRA-home-capital-link-review'],financialMovementId:null};
 const sales=context.sales.filter(s=>s.tradeId===link.tradeId),s=sales[0];
 if(sales.length!==1||identity(s.propertyRef)!==identity(propertyRef)||s.ownerId!==ownerId||s.soldOn!==sale.date||s.documentId!==sale.documentId||s.documentVersion!==sale.documentVersion||s.gainCents!==sale.certifiedTaxablePropertyGain.cents)return {pending:['IRA-home-capital-property-owner-date-gain'],financialMovementId:null};
 if(!acquisition||(acquisition.purpose??'purchase')!=='purchase'||s.acquiredOn!==acquisition.paidDate||s.purchaseDocumentId!==acquisition.deedDocumentId||s.purchaseDocumentVersion!==acquisition.deedDocumentVersion)return {pending:['IRA-home-capital-acquisition-evidence'],financialMovementId:null};
 return {pending:s.iraReinvestmentUnsupported?['IRA-home-capital-reinvestment-ira-coordination']:[],financialMovementId:s.financialMovementId};
}
export function changeIraHomePropertyGainTreatment2026(sale:IraHomeDisposition2026,mode:IraHomePropertyGainTreatment2026):IraHomeDisposition2026{
 if((sale.propertyGainTreatment??'external-zero-review')===mode)return {...sale};
 const {propertyCapitalReview,...rest}=sale;void propertyCapitalReview;
 return {...rest,propertyGainTreatment:mode,certifiedTaxablePropertyGain:{cents:sale.certifiedTaxablePropertyGain.cents,verified:false},propertyGainOrLossAndExemptionReviewed:false,noSeparateDeferredIncomeRecordedReviewed:false,...mode==='linked-capital-review'?{propertyCapitalReview:{tradeId:'',propertyIdentityDatesOwnerAndGainReviewed:false}}:{}};
}
export function changeIraHomeCapitalTrade2026(link:IraHomeCapitalLink2026,tradeId:string):IraHomeCapitalLink2026{return {...link,tradeId,propertyIdentityDatesOwnerAndGainReviewed:tradeId===link.tradeId&&link.propertyIdentityDatesOwnerAndGainReviewed};}
