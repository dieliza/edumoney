import type {CoreCandidateInput} from './pr-core-candidate';
import {compareReviewedPreferentialRates2026} from './pr-2026-preferential-rates';
/** Existing capital interface delegates to the common1033.20 allocation.
 * The15% eligibility, source reconciliation and financial balances are unchanged.
 */
export function compareCapitalPreference2026(input:CoreCandidateInput,agiCents:number,longGainCents:number,personalDeductionsCents:number,exemptionsCents:number){
 return compareReviewedPreferentialRates2026(input,agiCents,[{rateBasisPoints:1500,incomeCents:longGainCents}],personalDeductionsCents,exemptionsCents,'capital-preference');
}
