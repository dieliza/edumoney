import {simulatePrCoreCandidate,type CoreCandidateInput,type CoreCandidateResult} from './pr-core-candidate';
import {exact,money,safe,parseExact,plus,minimum,maximum,rational} from './pr-2026-exact';
/** PR Code1023.02/1033.20: compare regular taxation of all income against
 * ordinary taxation of the nonpreferential net plus15% on the preferential net.
 * The CBA comparison remains separate; no change to financial balances.
 */
export function compareCapitalPreference2026(input:CoreCandidateInput,agiCents:number,longGainCents:number,personalDeductionsCents:number,exemptionsCents:number){
 const normal=simulatePrCoreCandidate(input),pending:string[]=[];
 const result={normal,preferred:null as CoreCandidateResult|null,core:normal,pending,choice:null as 'normal'|'preferential'|null,preferentialNet:null as number|null};
 if(normal.status!=='candidate-computed'||input.method!=='regular'){pending.push('capital-preference-core');return result;}
 const agi=money(agiCents),gain=money(longGainCents),deductions=money(personalDeductionsCents),exemptions=money(exemptionsCents);
 if(gain===0n||gain>agi||!input.taxableNet?.verified||money(input.taxableNet.cents)!==maximum(rational(0n),rational(agi-deductions-exemptions)).n){pending.push('capital-preference-bases');return result;}
 if(input.regularForeignCredit?.cents!==0||input.alternativeForeignCredit?.cents!==0){pending.push('capital-preference-foreign-credit-coordination');return result;}
 // The Code requires proportional attribution at20,000USD. Until2026 official
 // percentage rounding is verified, only exact whole percentages (or no deduction)
 // can close: never silently reuse the2025 rounded-percent instruction.
 if(gain>=2000000n&&deductions>0n&&gain*100n%agi!==0n){pending.push('capital-preference-official-proportion-rounding');return result;}
 const allocated=gain>=2000000n?rational(deductions*gain,agi):rational(0n);
 const preferredNet=maximum(rational(0n),plus(rational(gain),rational(-allocated.n,allocated.d)));
 const regularNet=maximum(rational(0n),plus(rational(agi-gain-deductions-exemptions),allocated));
 if(preferredNet.d!==1n||regularNet.d!==1n){pending.push('capital-preference-official-rounding');return result;}
 result.preferentialNet=safe(preferredNet.n);
 const preferred=simulatePrCoreCandidate({...input,taxableNet:{cents:safe(regularNet.n),verified:true}});result.preferred=preferred;
 if(preferred.status!=='candidate-computed'){pending.push('capital-preference-ordinary-core');return result;}
 const special=rational(preferredNet.n*15n,100n),combined=plus(parseExact(preferred.exact.regularNet!),special),ordinary=parseExact(normal.exact.regularNet!);
 const chosen=minimum(ordinary,combined),usePreferred=combined.n*ordinary.d<ordinary.n*combined.d;
 result.choice=usePreferred?'preferential':'normal';
 // Detailed normal/ordinary-component comparisons remain in the workpaper result.
 // The shared core receives only the selected regular obligation and unchanged CBA.
 result.core={...(usePreferred?preferred:normal),exact:{...(usePreferred?preferred:normal).exact,regularNet:exact(chosen),regularAfterReduction:exact(chosen),liabilityBeforeOtherCredits:exact(maximum(chosen,parseExact(normal.exact.alternativeNet!)))}};
 return result;
}
