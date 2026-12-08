import {ordinaryIraFixture2026} from './pr-2026-ira-ordinary';
import {k} from './pr-2026-married';
export function iraWithholdingFixture2026(){const i=ordinaryIraFixture2026();i.source.ira!.withdrawals[0].amountCents=450000;i.source.ira!.withdrawalAdjustments=[{id:'tax-adjustment',accountId:'origin',amountCents:-50000,date:'2026-01-01',reversed:false}];i.ordinary.certifiedWithheld=k(50000);i.ordinary.withholdingAdjustmentId='tax-adjustment';i.ordinary.ordinaryWithholdingNotPenaltyOrFinalTaxReviewed=true;return i;}
