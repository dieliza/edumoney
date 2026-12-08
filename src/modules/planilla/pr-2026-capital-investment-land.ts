import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {CapitalShortTrade2026} from './pr-2026-capital-short';
import {money,safe} from './pr-2026-exact';
export type CapitalAssetKind2026='listed-security'|'pr-investment-land'|'pr-principal-residence';
export type InvestmentLandBasis2026={purchaseDocumentId:string;purchaseDocumentVersion:number;basisDocumentId:string;basisDocumentVersion:number;purchaseCost:ConfirmedMoney;capitalizedAcquisitionCosts:ConfirmedMoney;nondepreciableCapitalAdditions:ConfirmedMoney;basisReductions:ConfirmedMoney;
 vacantNondepreciableLandInPuertoRicoReviewed:boolean;investmentOnlyNeverPersonalRentalBusinessOrInventoryReviewed:boolean;cashPurchaseAndSaleNoDebtReliefOrOtherPropertyReviewed:boolean;deedOwnerDatesGrossAndSellingExpensesReviewed:boolean;costAndCapitalAdjustmentsSupportedNoDoubleDeductionsReviewed:boolean;noExemptionDeferralIncentivePrepaymentOrSpecialRegimeReviewed:boolean};
/** Ordinary purchased investment land only. 1034.01(a),1034.02(a),(b),
 * 1034.03,1034.04(a). Current tax basis may depend on older purchase records;
 * this does not implement an historical special-event regime. */
export function verifyInvestmentLandBasis2026(source:TaxSnapshot,proof:InvestmentLandBasis2026,certifiedAdjustedBasis:number){
 const pending:string[]=[];
 const current=(id:string,version:number)=>{const ds=source.documents.filter(d=>d.id===id&&!d.deletedAt);return ds.length===1&&ds[0].version===version&&['received','corrected'].includes(ds[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt);};
 if(source.year!==2026||!proof.vacantNondepreciableLandInPuertoRicoReviewed||!proof.investmentOnlyNeverPersonalRentalBusinessOrInventoryReviewed||!proof.cashPurchaseAndSaleNoDebtReliefOrOtherPropertyReviewed||!proof.deedOwnerDatesGrossAndSellingExpensesReviewed||!proof.costAndCapitalAdjustmentsSupportedNoDoubleDeductionsReviewed||!proof.noExemptionDeferralIncentivePrepaymentOrSpecialRegimeReviewed)pending.push('capital-land-scope');
 if(!current(proof.purchaseDocumentId,proof.purchaseDocumentVersion)||!current(proof.basisDocumentId,proof.basisDocumentVersion))pending.push('capital-land-current-basis-evidence');
 const cost=verifyPurchasedPropertyCostBasis2026(source,proof,certifiedAdjustedBasis);pending.push(...cost.pending.map(p=>p.replace('capital-cost-','capital-land-')));return {pending:[...new Set(pending)],adjustedBasisCents:pending.length?null:cost.adjustedBasisCents,financialWrites:false as const};
}
export type PurchasedPropertyCostBasis2026=Pick<InvestmentLandBasis2026,'purchaseDocumentId'|'purchaseDocumentVersion'|'basisDocumentId'|'basisDocumentVersion'|'purchaseCost'|'capitalizedAcquisitionCosts'|'nondepreciableCapitalAdditions'|'basisReductions'>;
export function verifyPurchasedPropertyCostBasis2026(source:TaxSnapshot,proof:PurchasedPropertyCostBasis2026,certifiedAdjustedBasis:number){
 const pending:string[]=[];const current=(id:string,version:number)=>{const ds=source.documents.filter(d=>d.id===id&&!d.deletedAt);return ds.length===1&&ds[0].version===version&&['received','corrected'].includes(ds[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt);};
 if(source.year!==2026||!current(proof.purchaseDocumentId,proof.purchaseDocumentVersion)||!current(proof.basisDocumentId,proof.basisDocumentVersion))pending.push('capital-cost-current-basis-evidence');
 let adjustedBasisCents:number|null=null;
 try{const facts=[proof.purchaseCost,proof.capitalizedAcquisitionCosts,proof.nondepreciableCapitalAdditions,proof.basisReductions];if(facts.some(v=>!v.verified))pending.push('capital-cost-basis-confirmation');const [cost,fees,additions,reductions]=facts.map(v=>money(v.cents)),basis=cost+fees+additions-reductions;if(cost===0n||basis<0n||basis!==money(certifiedAdjustedBasis))pending.push('capital-cost-adjusted-basis');if(!pending.length)adjustedBasisCents=safe(basis);}catch{pending.push('capital-cost-invalid-amount');}
 return {pending:[...new Set(pending)],adjustedBasisCents,financialWrites:false as const};
}

export function investmentLandBasisTemplate2026():InvestmentLandBasis2026{const blank=()=>({cents:0,verified:false});return {purchaseDocumentId:'',purchaseDocumentVersion:0,basisDocumentId:'',basisDocumentVersion:0,purchaseCost:blank(),capitalizedAcquisitionCosts:blank(),nondepreciableCapitalAdditions:blank(),basisReductions:blank(),vacantNondepreciableLandInPuertoRicoReviewed:false,investmentOnlyNeverPersonalRentalBusinessOrInventoryReviewed:false,cashPurchaseAndSaleNoDebtReliefOrOtherPropertyReviewed:false,deedOwnerDatesGrossAndSellingExpensesReviewed:false,costAndCapitalAdjustmentsSupportedNoDoubleDeductionsReviewed:false,noExemptionDeferralIncentivePrepaymentOrSpecialRegimeReviewed:false};}
export function changeCapitalAssetKind2026(trade:CapitalShortTrade2026,kind:CapitalAssetKind2026):CapitalShortTrade2026{
 const {investmentLandReview:discarded,principalResidenceReview:discardedResidence,...rest}=trade;void discarded;void discardedResidence;
 return {...rest,capitalAssetKind:kind,...kind==='pr-investment-land'?{investmentLandReview:investmentLandBasisTemplate2026()}:{},ownershipAndMaritalPropertyReviewed:false,brokerDatesAdjustedBasisGrossAndFeesReviewed:false,noGiftInheritanceReorgOptionShortSaleRelatedPartyOrDecreeReviewed:false,noSeparateGainIncomeRecordedReviewed:false,grossProceeds:{...trade.grossProceeds,verified:false},adjustedBasis:{...trade.adjustedBasis,verified:false},sellingExpenses:{...trade.sellingExpenses,verified:false},certifiedWithheld:{...trade.certifiedWithheld,verified:false}};
}
/** A different evidence document cannot inherit approvals for the old property. */
export function resetInvestmentLandEvidence2026(proof:InvestmentLandBasis2026):InvestmentLandBasis2026{return {...proof,...investmentLandBasisTemplate2026(),purchaseDocumentId:proof.purchaseDocumentId,purchaseDocumentVersion:proof.purchaseDocumentVersion,basisDocumentId:proof.basisDocumentId,basisDocumentVersion:proof.basisDocumentVersion,purchaseCost:{...proof.purchaseCost,verified:false},capitalizedAcquisitionCosts:{...proof.capitalizedAcquisitionCosts,verified:false},nondepreciableCapitalAdditions:{...proof.nondepreciableCapitalAdditions,verified:false},basisReductions:{...proof.basisReductions,verified:false}};}
export function changeInvestmentLandDocument2026(proof:InvestmentLandBasis2026,field:'purchaseDocumentId'|'basisDocumentId',documentId:string,documentVersion:number):InvestmentLandBasis2026{return {...resetInvestmentLandEvidence2026(proof),[field]:documentId,[field==='purchaseDocumentId'?'purchaseDocumentVersion':'basisDocumentVersion']:documentVersion};}
