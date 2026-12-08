import {simulatePrCoreCandidate,type CoreCandidateInput,type CoreCandidateResult} from './pr-core-candidate';
import {exact,money,safe,parseExact,plus,minimum,maximum,rational} from './pr-2026-exact';
export type ReviewedPreferentialRate2026={rateBasisPoints:1000|1500;incomeCents:number};
/** Shared1033.20 allocation for reviewed10%/15% categories. Eligibility and
 * withholding credit are verified by their source modules, never inferred here.
 * CBA retains its independently reviewed input, including these incomes.
 */
export function compareReviewedPreferentialRates2026(input:CoreCandidateInput,agiCents:number,bands:readonly ReviewedPreferentialRate2026[],personalDeductionsCents:number,exemptionsCents:number,pendingPrefix='preferential-rates'){
 const normal=simulatePrCoreCandidate(input),pending:string[]=[],fail=(key:string)=>pending.push(pendingPrefix+'-'+key);
 const result={normal,preferred:null as CoreCandidateResult|null,core:normal,pending,choice:null as 'normal'|'preferential'|null,preferentialNet:null as number|null,byRate:[] as {rateBasisPoints:1000|1500;incomeCents:number;allocatedDeductionsCents:number;netCents:number}[]};
 if(normal.status!=='candidate-computed'||input.method!=='regular'){fail('core');return result;}
 const agi=money(agiCents),deductions=money(personalDeductionsCents),exemptions=money(exemptionsCents),grouped=new Map<1000|1500,bigint>();
 for(const b of bands){if(![1000,1500].includes(b.rateBasisPoints)){fail('verified-rate-required');return result;}grouped.set(b.rateBasisPoints,(grouped.get(b.rateBasisPoints)??0n)+money(b.incomeCents));}
 const gain=[...grouped.values()].reduce((a,b)=>a+b,0n);
 if(gain===0n||gain>agi||!input.taxableNet?.verified||money(input.taxableNet.cents)!==maximum(rational(0n),rational(agi-deductions-exemptions)).n){fail('bases');return result;}
 if(input.regularForeignCredit?.cents!==0||input.alternativeForeignCredit?.cents!==0){fail('foreign-credit-coordination');return result;}
 let allocatedTotal=0n,preferredTotal=0n,special=rational(0n);
 for(const [rate,income] of grouped){
  if(gain>=2000000n&&deductions>0n&&income*100n%agi!==0n){fail('official-proportion-rounding');return result;}
  const allocation=gain>=2000000n?rational(deductions*income,agi):rational(0n),net=maximum(rational(0n),plus(rational(income),rational(-allocation.n,allocation.d)));
  if(allocation.d!==1n||net.d!==1n){fail('official-rounding');return result;}
  allocatedTotal+=allocation.n;preferredTotal+=net.n;special=plus(special,rational(net.n*BigInt(rate),10000n));
  result.byRate.push({rateBasisPoints:rate,incomeCents:safe(income),allocatedDeductionsCents:safe(allocation.n),netCents:safe(net.n)});
 }
 const regularNet=maximum(rational(0n),rational(agi-gain-deductions-exemptions+allocatedTotal));
 result.preferentialNet=safe(preferredTotal);
 const preferred=simulatePrCoreCandidate({...input,taxableNet:{cents:safe(regularNet.n),verified:true}});result.preferred=preferred;
 if(preferred.status!=='candidate-computed'){fail('ordinary-core');return result;}
 const combined=plus(parseExact(preferred.exact.regularNet!),special),ordinary=parseExact(normal.exact.regularNet!),chosen=minimum(ordinary,combined),usePreferred=combined.n*ordinary.d<ordinary.n*combined.d;
 result.choice=usePreferred?'preferential':'normal';
 result.core={...(usePreferred?preferred:normal),exact:{...(usePreferred?preferred:normal).exact,regularNet:exact(chosen),regularAfterReduction:exact(chosen),liabilityBeforeOtherCredits:exact(maximum(chosen,parseExact(normal.exact.alternativeNet!)))}};
 return result;
}
