import {iraConversionBankFixture2026} from './pr-2026-ira-conversion-bank';
import {k} from './pr-2026-married';
export function iraConversionBankNoRetentionFixture2026(){const i=iraConversionBankFixture2026(),p=i.row.conversionReview!,b=p.bankWithholdingReview!;p.withholdingTreatment='ordinary-bank-no-withholding';b.retentionMode='none';b.certifiedNoWithholdingReviewed=true;b.retainedAndRemittedNotPenaltyOrFinalTaxReviewed=false;b.certifiedWithheld=k(0);b.adjustmentId='';i.source.ira!.contributions[0].amountCents=500000;i.source.ira!.withdrawalAdjustments=[];return i;}
