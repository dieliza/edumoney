import {iraElectionFixture2026} from './pr-2026-ira-election';
import {iraBankElectionFixture2026} from './pr-2026-ira-bank-election';
import {iraPublicRetireeFixture2026} from './pr-2026-ira-public-retiree';
import {inheritedOrdinaryFixture2026} from './pr-2026-ira-inherited-ordinary';
import {doc} from './pr-2026-married';
export function beneficiaryElectionFixture2026(category:'pr-source-non-bank'|'pr-public-retiree-non-bank'|'pr-bank-interest'='pr-source-non-bank',atSource=0){const i=category==='pr-bank-interest'?iraBankElectionFixture2026(atSource):category==='pr-public-retiree-non-bank'?iraPublicRetireeFixture2026():iraElectionFixture2026(),h=inheritedOrdinaryFixture2026().ordinary.inheritedOrdinaryReview!;i.source.documents.push(doc('death-proof'),doc('beneficiary-proof'));i.ordinary.withdrawalAgeMode='beneficiary-pr-source-election10';i.ordinary.ownQualifiedPrDeductibleAccountReviewed=false;i.ordinary.inheritedOrdinaryReview=h;i.ordinary.prSourceElectionReview!.noConversionInheritanceRolloverExcessOrOtherSpecialEventReviewed=false;return i;}
