import {candidateMedicalDeduction} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';
/** PR1034.01(c)(2),(3),1031.04(15),(17),1031.05.
 * Recompute the net WITHOUT capital, including its own medical AGI threshold,
 * before limiting the current excess to that net or1,000USD. No cash posting.
 */
export function limitCurrentCapitalLoss2026(input:{excessCents:number;agiWithoutCapitalCents:number;medicalExpensesCents:number;iraDeductionCents:number;exemptionsCents:number}){
 const pending:string[]=[],excess=money(input.excessCents),gross=money(input.agiWithoutCapitalCents),ira=money(input.iraDeductionCents),exemptions=money(input.exemptionsCents);money(input.medicalExpensesCents);
 const medical=candidateMedicalDeduction({cents:input.agiWithoutCapitalCents,verified:true},{cents:input.medicalExpensesCents,verified:true})!;
 if(medical.denominator!=='1')pending.push('capital-loss-limit-official-rounding');
 const net=gross-ira-exemptions-(medical.denominator==='1'?BigInt(medical.numerator):0n),available=net>0n?net:0n,allowed=[excess,100000n,available].reduce((a,b)=>a<b?a:b);
 return {ruleVersion:'PR-2026-capital-loss-limit.1',pending,netWithoutCapitalCents:pending.length?null:safe(available),deductionCents:pending.length?null:safe(allowed),remainingCurrentLossCents:pending.length?null:safe(excess-allowed),adjustedGrossCandidateCents:pending.length?null:safe(gross-allowed)};
}
