import {homeDispositionFixture2026} from './pr-2026-ira-home-disposition';
import {residenceNoElectionFixture2026} from './pr-2026-capital-residence-no-reinvestment';
import {k} from './pr-2026-married';
export function iraHomeCapitalFixture2026(){const i=homeDispositionFixture2026(),p=residenceNoElectionFixture2026();
 i.home.purpose='purchase';i.home.principalResidencePurchaseReviewed=true;i.home.optionContractSubmittedToTrusteeReviewed=true;i.home.deedPricePortionAndIraAccountReferenceReviewed=true;i.home.deedDocumentId='deed';i.home.deedDocumentVersion=1;i.home.purchaseOptionDocumentId='option';i.home.purchaseOptionDocumentVersion=1;
 i.source.documents.push(...p.source.documents.filter(d=>!i.source.documents.some(o=>o.id===d.id)));i.value.capitalShort=p.capital;
 p.trade.principalResidenceReview!.purchaseDocumentId=i.home.deedDocumentId;p.trade.principalResidenceReview!.purchaseDocumentVersion=i.home.deedDocumentVersion;p.trade.assetRef=i.home.propertyRef;p.trade.documentId='sale';p.trade.acquiredOn=i.home.paidDate;p.trade.soldOn=i.home.dispositionReview!.date;p.trade.principalResidenceReview!.noReinvestmentReview!.reviewedThroughDate='2026-12-08';
 i.home.dispositionReview!.certifiedTaxablePropertyGain=k(500000);i.home.dispositionReview!.propertyGainTreatment='linked-capital-review';i.home.dispositionReview!.propertyCapitalReview={tradeId:p.trade.id,propertyIdentityDatesOwnerAndGainReviewed:true};
 i.value.working.facts.adjustedGrossIncome=k(2400000);i.value.working.deductions.medical.adjustedGrossIncome=k(2400000);i.value.working.facts.alternativeNet=k(2050000);
 return {...i,trade:p.trade,capital:p.capital};
}
