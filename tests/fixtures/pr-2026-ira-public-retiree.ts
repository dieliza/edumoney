import {iraElectionFixture2026} from './pr-2026-ira-election';
import {iraPublicRetireeReviewTemplate2026} from '../../src/modules/planilla/pr-2026-ira-pr-source-election';
import {doc} from './pr-2026-married';
export function iraPublicRetireeFixture2026(){const i=iraElectionFixture2026();i.source.documents.push(doc('benefits'));const p=i.ordinary.prSourceElectionReview!;p.electionCategory='pr-public-retiree-non-bank';p.institutionCertifiedPrSourceNonBankEarningsReviewed=false;p.publicRetireeReview={...iraPublicRetireeReviewTemplate2026(),system:'pr-government-instrumentalities',benefitsDocumentId:'benefits',benefitsDocumentVersion:1,benefitsStartedOn:'2025-01-01',namedSystemAndActiveRetirementBenefitsReviewed:true,institutionCertifiedNonBankDistributionReviewed:true};return i;}
