import {UserInputError} from '../../core/errors';
import {PR_2026_CANDIDATE as rules} from './pr-2026-candidate';

/** Exact cents as a rational. No guessed SURI rounding and no floating-point money arithmetic. */
export type ExactCents = {numerator:string;denominator:string};
type Fraction={n:bigint;d:bigint};
const gcd=(a:bigint,b:bigint):bigint=>b===0n?a:gcd(b,a%b);
const fraction=(n:bigint,d=1n):Fraction=>{const common=gcd(n<0n?-n:n,d);return {n:n/common,d:d/common};};
const serialize=(v:Fraction):ExactCents=>({numerator:String(v.n),denominator:String(v.d)});
const plus=(a:Fraction,b:Fraction)=>fraction(a.n*b.d+b.n*a.d,a.d*b.d);
const minus=(a:Fraction,b:Fraction)=>fraction(a.n*b.d-b.n*a.d,a.d*b.d);
const rate=(n:bigint,bps:number)=>fraction(n*BigInt(bps),10_000n);
const times=(v:Fraction,bps:number)=>fraction(v.n*BigInt(bps),v.d*10_000n);
const min=(a:Fraction,b:Fraction)=>a.n*b.d<=b.n*a.d?a:b;
const max=(a:Fraction,b:Fraction)=>a.n*b.d>=b.n*a.d?a:b;
const money=(n:number)=>{if(!Number.isSafeInteger(n)||n<0)throw new UserInputError('Usa centavos enteros no negativos dentro del rango seguro.');return BigInt(n);};
export type ConfirmedMoney={cents:number;verified:boolean};
export interface CoreCandidateInput {
  year:number;fullYearPrResident:boolean|null;scopeReviewed:boolean|null;
  method:'regular'|'optional-services';
  taxableNet:ConfirmedMoney|null;grossForReduction:ConfirmedMoney|null;
  /** Gradual cap excludes the additional veteran exemption. */
  personalAndDependentExemptions:ConfirmedMoney|null;
  onlySalaryOrQualifyingPension:boolean|null;
  alternativeNet:ConfirmedMoney|null;regularForeignCredit:ConfirmedMoney|null;alternativeForeignCredit:ConfirmedMoney|null;
  optional?:{gross:ConfirmedMoney|null;qualifyingServices:ConfirmedMoney|null;withheldOrEstimatedRequirementMet:boolean|null;timelyFullPaymentRequirementMet:boolean|null};
}
export type CoreCandidateResult={foreignCreditsApplied?:boolean;previousAlternativeCreditApplied?:boolean;status:'pending'|'candidate-computed';ruleVersion:string;pending:string[];exact:Partial<Record<'regularTable'|'gradual'|'regularAfterReduction'|'regularNet'|'alternativeGross'|'alternativeNet'|'liabilityBeforeOtherCredits'|'optionalServices',ExactCents>>;finalAmountCents:null;filingReady:false;productionEnabled:false};
/** Isolated research/test calculation. No ledger write, no live tax result, no official line numbers. */
export function simulatePrCoreCandidate(input:CoreCandidateInput):CoreCandidateResult {
  const out:CoreCandidateResult={status:'pending',ruleVersion:rules.id,pending:[],exact:{},finalAmountCents:null,filingReady:false,productionEnabled:false};
  if(input.year!==rules.year){out.pending.push('unsupported-year');return out;}
  if(input.fullYearPrResident!==true||input.scopeReviewed!==true){out.pending.push('residency-and-scope-review');return out;}
  function confirmed(value:ConfirmedMoney|null|undefined,key:string){if(!value||value.verified!==true){out.pending.push(key);return null;}return money(value.cents);}
  if(input.method==='optional-services'){
    const optional=input.optional,gross=confirmed(optional?.gross,'optional-gross'),services=confirmed(optional?.qualifyingServices,'optional-service-income');
    if(optional?.withheldOrEstimatedRequirementMet!==true)out.pending.push('optional-withholding-or-estimated-payments');
    if(optional?.timelyFullPaymentRequirementMet!==true)out.pending.push('optional-full-payment-by-unextended-deadline');
    if(gross===null||services===null||out.pending.length)return out;
    if(gross===0n||services>gross||services*10_000n<gross*BigInt(rules.optionalServices.minimumServiceShareBps)){out.pending.push('optional-service-share');return out;}
    const band=rules.optionalServices.bands.find(b=>b.throughCents===null||gross<=BigInt(b.throughCents))!;
    const tax=serialize(rate(gross,band.rateBps));out.exact.optionalServices=tax;out.exact.liabilityBeforeOtherCredits=tax;
  }else if(input.method==='regular'){
    const taxable=confirmed(input.taxableNet,'regular-taxable-net'),gross=confirmed(input.grossForReduction,'gross-reduction-basis'),exemptions=confirmed(input.personalAndDependentExemptions,'personal-dependent-cap-basis');
    if(taxable===null||gross===null||exemptions===null)return out;
    const band=rules.regular.brackets.find(b=>b.throughCents===null||taxable<=BigInt(b.throughCents))!;
    const table=plus(fraction(BigInt(band.baseCents)),rate(taxable-BigInt(band.overCents),band.rateBps));
    const gradual=rules.regular.gradual,excess=taxable>BigInt(gradual.thresholdCents)?taxable-BigInt(gradual.thresholdCents):0n;
    const adjustment=min(rate(excess,gradual.rateBps),plus(fraction(BigInt(gradual.baseCapCents)),rate(exemptions,gradual.exemptionRateBps)));
    const reduction=gross<=BigInt(rules.regular.reduction.grossThresholdCents)?rules.regular.reduction.lowBps:rules.regular.reduction.highBps;
    const regular=times(plus(table,adjustment),reduction);
    out.exact.regularTable=serialize(table);out.exact.gradual=serialize(adjustment);out.exact.regularAfterReduction=serialize(regular);
    const foreign=confirmed(input.regularForeignCredit,'verified-regular-foreign-credit');if(foreign===null)return out;
    if(foreign*regular.d>regular.n){out.pending.push('regular-credit-exceeds-tax');return out;}
    const regularNet=minus(regular,fraction(foreign));out.exact.regularNet=serialize(regularNet);
    let alternative=fraction(0n);
    if(typeof input.onlySalaryOrQualifyingPension!=='boolean'){out.pending.push('alternative-applicability');return out;}
    if(input.onlySalaryOrQualifyingPension!==true){
      const base=confirmed(input.alternativeNet,'separate-alternative-net-basis'),credit=confirmed(input.alternativeForeignCredit,'verified-alternative-foreign-credit');if(base===null||credit===null)return out;
      const alternativeBand=rules.alternative.bands.find(b=>b.throughCents===null||base<=BigInt(b.throughCents))!;
      alternative=rate(base,alternativeBand.rateBps);out.exact.alternativeGross=serialize(alternative);
      if(credit*alternative.d>alternative.n){out.pending.push('alternative-credit-exceeds-tax');return out;}
      alternative=minus(alternative,fraction(credit));
    }
    out.exact.alternativeNet=serialize(alternative);out.exact.liabilityBeforeOtherCredits=serialize(max(regularNet,alternative));
  }else {out.pending.push('unsupported-method');return out;}
  out.status='candidate-computed';out.pending.push('owner-approval','official-rounding','remaining-credits-payments-and-annexes');return out;
}

export function candidateMedicalDeduction(agi:ConfirmedMoney,unreimbursedEligibleExpenses:ConfirmedMoney):ExactCents|null {
  if(!agi.verified||!unreimbursedEligibleExpenses.verified)return null;
  return serialize(max(fraction(0n),minus(fraction(money(unreimbursedEligibleExpenses.cents)),rate(money(agi.cents),rules.medical.thresholdBps))));
}
/** PR account eligibility/timing must be reviewed; do not import federal Roth or catch-up treatment. */
export function candidatePrIraDeduction(input:{year:number;age:number;accountType:'pr_deductible'|'pr_nondeductible'|'traditional'|'roth';eligible: boolean|null;cashContributions:ConfirmedMoney;eligibleEarnedIncome:ConfirmedMoney}):number|null {
  if(!['pr_deductible','pr_nondeductible'].includes(input.accountType))return null;
  if(input.year!==rules.year||input.eligible!==true||!input.cashContributions.verified||!input.eligibleEarnedIncome.verified)return null;
  if(!Number.isInteger(input.age)||input.age<0||input.age>125)throw new UserInputError('Edad inválida.');
  const contribution=money(input.cashContributions.cents),earned=money(input.eligibleEarnedIncome.cents);
  if(input.age>=75||input.accountType==='pr_nondeductible')return 0;
  return Number([contribution,earned,BigInt(rules.ira.baseLimitCents)].reduce((a,b)=>a<b?a:b));
}

export function candidateExemptions(input:{status:'individual'|'joint';fullDependents:number|null;sharedDependents:number|null;qualifyingVeterans:number|null;eligibilityReviewed:boolean|null}) {
  if(input.eligibilityReviewed!==true||input.fullDependents===null||input.sharedDependents===null||input.qualifyingVeterans===null)return null;
  if(!['individual','joint'].includes(input.status))throw new UserInputError('Estado de radicación sin verificar.');
  const full=money(input.fullDependents),shared=money(input.sharedDependents),veterans=money(input.qualifyingVeterans);
  if(veterans>BigInt(input.status==='joint'?2:1))throw new UserInputError('Revisa la cantidad de veteranos elegibles.');
  const personal=BigInt(input.status==='joint'?rules.exemptions.jointCents:rules.exemptions.individualCents);
  const dependents=full*BigInt(rules.exemptions.dependentCents)+shared*BigInt(rules.exemptions.sharedDependentCents),veteran=veterans*BigInt(rules.exemptions.veteranCents);
  const safe=(n:bigint)=>{if(n>BigInt(Number.MAX_SAFE_INTEGER))throw new UserInputError('Cantidad fuera del rango seguro.');return Number(n);};
  return {personalCents:safe(personal),dependentCents:safe(dependents),veteranCents:safe(veteran),gradualCapExemptionsCents:safe(personal+dependents)};
}
