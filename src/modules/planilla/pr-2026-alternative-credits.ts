import type {CoreCandidateResult,ConfirmedMoney,ExactCents} from './pr-core-candidate';
import {candidateForeignCredit2026} from './pr-2026-credits-payments';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,exact,money,rational,parseExact,minus,minimum,maximum} from './pr-2026-exact';

export const PR_2026_ALTERNATIVE_CREDIT_RULES={
 id:'PR-INDIVIDUAL-2026-CBA-credits.1',code:PR_2026_CANDIDATE.code,
 foreignSection:'1021.02(a)(5),1051.01(b)',priorSection:'1021.02(a)(6)',
 priorCreditLimitBps:2500,eligibleOriginYears:[[2009,2013],[2019,2025]],
 status:'pending-owner-approval',productionEnabled:false,
} as const;
type ForeignFacts=Parameters<typeof candidateForeignCredit2026>[0];
export type AlternativeForeignFacts=Omit<ForeignFacts,'taxBeforeCredit'> & {
 alternativeBasesAndAdjustmentsReviewed:boolean;noForeignCarryoversOrRefundAdjustmentsReviewed:boolean;
};
const same=(a:ExactCents,b:ExactCents)=>{const x=parseExact(a),y=parseExact(b);return x.n*y.d===y.n*x.d;};

/** Same per-country/overall arithmetic, using separately reviewed CBA bases and CBA tax.
 * Does not use corporate AMT §1051.03 or import its 90% limitation into individual CBA.
 */
export function candidateAlternativeForeignCredit2026(f:AlternativeForeignFacts & {alternativeTax:{value:ExactCents;verified:boolean}}){
 if(!f.alternativeBasesAndAdjustmentsReviewed||!f.noForeignCarryoversOrRefundAdjustmentsReviewed){
  return {...candidateStatus,ruleVersion:PR_2026_ALTERNATIVE_CREDIT_RULES.id,basis:'alternative' as const,pending:['CBA-foreign-bases-and-history-review'],credit:null,byCountry:[],overallLimit:null};
 }
 const result=candidateForeignCredit2026({...f,taxBeforeCredit:f.alternativeTax});
 return {...result,ruleVersion:PR_2026_ALTERNATIVE_CREDIT_RULES.id,basis:'alternative' as const};
}

/** Apply regular and alternative foreign credits once to their own bases, then compare net tax.
 * Entry requires a core with explicitly reviewed ZERO foreign credits, to avoid double use.
 * Fractional credits stay exact; the live core's integer-cents inputs are not rounded to fit.
 */
export function applyPr2026ForeignCredits(core:CoreCandidateResult,regular:Omit<ForeignFacts,'taxBeforeCredit'>,alternative:AlternativeForeignFacts){
 const pending:string[]=[];
 const {regularAfterReduction:regularGross,regularNet,alternativeGross,alternativeNet}=core.exact;
 const base={...candidateStatus,pending,core:null as CoreCandidateResult|null,regular:null as ReturnType<typeof candidateForeignCredit2026>|null,alternative:null as ReturnType<typeof candidateAlternativeForeignCredit2026>|null};
 if(core.ruleVersion!==PR_2026_CANDIDATE.id||core.status!=='candidate-computed'||!regularGross||!regularNet||!alternativeGross||!alternativeNet){pending.push('foreign-core-review');return base;}
 if(!same(regularGross,regularNet)||!same(alternativeGross,alternativeNet)||core.foreignCreditsApplied||core.previousAlternativeCreditApplied){pending.push('foreign-credit-already-applied');return base;}
 const reg=candidateForeignCredit2026({...regular,taxBeforeCredit:{value:regularGross,verified:true}});
 const alt=candidateAlternativeForeignCredit2026({...alternative,alternativeTax:{value:alternativeGross,verified:true}});
 pending.push(...reg.pending,...alt.pending);
 if(!reg.credit||!alt.credit)return {...base,regular:reg,alternative:alt};
 const netRegular=minus(parseExact(regularGross),parseExact(reg.credit));
 const netAlternative=minus(parseExact(alternativeGross),parseExact(alt.credit));
 const updated:CoreCandidateResult={...core,foreignCreditsApplied:true,exact:{...core.exact,regularNet:exact(netRegular),alternativeNet:exact(netAlternative),liabilityBeforeOtherCredits:exact(maximum(netRegular,netAlternative))}};
 return {...base,core:updated,regular:reg,alternative:alt};
}

export type PreviousAlternativeCreditFacts={
 year:number;completeOriginHistoryReviewed:boolean;ordinaryScopeReviewed:boolean;
 origins:{year:number;evidenceId:string;verified:boolean;alternativeNetPaid:ConfirmedMoney;regularNet:ConfirmedMoney;alternativeTaxAttributableToNondeductibleExpenses:ConfirmedMoney}[];
 previouslyUsed:ConfirmedMoney;
};
/** Historical amounts are the verified excess-payment origin records, not all annual taxes.
 * No sale, transfer or refund of this credit. Current CBA/regular comparison caps use at 25%.
 */
export function applyPr2026PreviousAlternativeCredit(core:CoreCandidateResult,f:PreviousAlternativeCreditFacts){
 const pending:string[]=[];
 const base={...candidateStatus,pending,core:null as CoreCandidateResult|null,available:null as ExactCents|null,creditUsed:null as ExactCents|null,remaining:null as ExactCents|null,limit:null as ExactCents|null};
 if(core.ruleVersion!==PR_2026_CANDIDATE.id||core.status!=='candidate-computed'||!core.exact.regularNet||!core.exact.alternativeNet||core.previousAlternativeCreditApplied){pending.push('prior-CBA-core-review-or-already-applied');return base;}
 if(f.year!==2026||!f.completeOriginHistoryReviewed||!f.ordinaryScopeReviewed||!f.previouslyUsed.verified)pending.push('prior-CBA-history-scope');
 const years=new Set<number>(),evidence=new Set<string>();
 let generated=0n;
 for(const origin of f.origins){
  if(!Number.isInteger(origin.year)||!PR_2026_ALTERNATIVE_CREDIT_RULES.eligibleOriginYears.some(([from,to])=>origin.year>=from&&origin.year<=to)||years.has(origin.year)||!origin.evidenceId.trim()||evidence.has(origin.evidenceId)||!origin.verified){pending.push(`prior-CBA-origin:${origin.year}`);continue;}
  years.add(origin.year);evidence.add(origin.evidenceId);
  if(!origin.alternativeNetPaid.verified||!origin.regularNet.verified||!origin.alternativeTaxAttributableToNondeductibleExpenses.verified){pending.push(`prior-CBA-origin-amounts:${origin.year}`);continue;}
  const paid=money(origin.alternativeNetPaid.cents),regular=money(origin.regularNet.cents),adjustment=money(origin.alternativeTaxAttributableToNondeductibleExpenses.cents);
  if(paid<regular||adjustment>paid-regular||(origin.year<2019&&adjustment!==0n)){pending.push(`prior-CBA-origin-adjustment:${origin.year}`);continue;}
  generated+=paid-regular-adjustment;
 }
 if(pending.length)return base;
 const used=money(f.previouslyUsed.cents);
 if(used>generated){pending.push('prior-CBA-used-exceeds-generated');return base;}
 const available=rational(generated-used);
 const regular=parseExact(core.exact.regularNet!),alternative=parseExact(core.exact.alternativeNet!);
 const excess=maximum(minus(regular,alternative),rational(0n));
 const limit=rational(excess.n*BigInt(PR_2026_ALTERNATIVE_CREDIT_RULES.priorCreditLimitBps),excess.d*10000n);
 const credit=minimum(available,limit);
 const liability=maximum(minus(regular,credit),alternative);
 return {...base,available:exact(available),limit:exact(limit),creditUsed:exact(credit),remaining:exact(minus(available,credit)),core:{...core,previousAlternativeCreditApplied:true,exact:{...core.exact,liabilityBeforeOtherCredits:exact(liability)}}};
}
