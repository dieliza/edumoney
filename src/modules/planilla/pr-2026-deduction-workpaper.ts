import type {TaxSnapshot} from '../tax/types';
import {preparePr2026EmployerIra,type EmployerIraReview} from './pr-2026-employer-ira';
import {UserInputError} from '../../core/errors';
import {candidateExemptions,candidateMedicalDeduction,candidatePrIraDeduction,type ConfirmedMoney} from './pr-core-candidate';

type ExemptionFacts=Parameters<typeof candidateExemptions>[0];
type IraFacts=Parameters<typeof candidatePrIraDeduction>[0];
export type ReviewedIraContribution={id:string;taxpayerId:string;year:number;cents:number;verified:boolean;kind:'contribution'|'opening-balance'|'return'|'withdrawal'|'correction';accountType:IraFacts['accountType']};
export type JointIraReview={
 year:2026;spousesAndOrdinaryJointReturnReviewed:boolean;completeContributionsAndEligibleIncomeReviewed:boolean;
 /** Absence of plan coordination must be reviewed, or replaced by employerPlanReview. */
 noQualifiedOrFederalEmployerPlanCoordinationNeededReviewed:boolean;
 combinedEligibleEarnedIncome:ConfirmedMoney;
 /** Required only when the shared income limit binds. Reviewed allocations are facts, not user-entered limits. */
 allocation?:{taxpayerId:string;deduction:ConfirmedMoney}[];
};
export type IraTaxpayerFacts={id:string;age:number;eligible:boolean|null;eligibleEarnedIncome:ConfirmedMoney};
const cents=(n:number)=>{if(!Number.isSafeInteger(n)||n<0)throw new UserInputError('Importe inválido para la hoja de deducciones.');return n;};
const sum=(a:number,b:number)=>cents(a+cents(b));

/** Schedule A/A1 candidate working facts only; no official field mapping or live activation.
 * IRA opening balances and earnings are not contributions. Contributions are aggregated per
 * person across accounts before applying the existing candidate PR limit once.
 */
export function preparePr2026Deductions(input:{
 source?:TaxSnapshot;
 exemptions:ExemptionFacts;
 medical:{adjustedGrossIncome:ConfirmedMoney;unreimbursedEligibleExpenses:ConfirmedMoney};
 ira:{contributions:ReviewedIraContribution[];taxpayers:IraTaxpayerFacts[];jointReview?:JointIraReview;employerPlanReview?:EmployerIraReview};
}) {
 const pending:string[]=[],seen=new Set<string>();
 const exemptions=candidateExemptions(input.exemptions);
 if(!exemptions)pending.push('A1-dependent-and-exemption-eligibility');
 const medical=candidateMedicalDeduction(input.medical.adjustedGrossIncome,input.medical.unreimbursedEligibleExpenses);
 if(!medical)pending.push('A-medical-eligibility-and-AGI');
 const grouped=new Map<string,number>(),excluded:string[]=[];
 const people=new Map<string,IraTaxpayerFacts>();
 for(const p of input.ira.taxpayers){if(!p.id.trim())pending.push('IRA-empty-taxpayer');if(people.has(p.id))throw new UserInputError('Persona repetida en la revisión de IRA.');people.set(p.id,p);}
 for(const c of input.ira.contributions){
  if(c.year!==2026)continue;
  if(seen.has(c.id)){pending.push(`IRA-duplicate:${c.id}`);continue;}seen.add(c.id);
  if(c.kind==='opening-balance'){excluded.push(c.id);continue;}
  if(c.kind!=='contribution'){pending.push(`IRA-movement-treatment:${c.id}`);continue;}
  cents(c.cents);
  if(!c.verified||!people.has(c.taxpayerId)){pending.push(`IRA-contribution-review:${c.id}`);continue;}
  if(c.accountType==='pr_nondeductible'){excluded.push(c.id);continue;}
  if(c.accountType!=='pr_deductible'){pending.push(`IRA-jurisdiction-and-type:${c.id}`);continue;}
  grouped.set(c.taxpayerId,sum(grouped.get(c.taxpayerId)??0,c.cents));
 }
 const employerCoordination=input.ira.employerPlanReview?preparePr2026EmployerIra(input.source,input.ira.taxpayers,input.ira.employerPlanReview):null;
 if(employerCoordination)pending.push(...employerCoordination.pending);
 const joint=input.exemptions.status==='joint',jointReview=input.ira.jointReview;
 const hasIraFacts=input.ira.taxpayers.length>0||input.ira.contributions.some(c=>c.year===2026&&c.kind!=='opening-balance');
 let combinedIncome:number|null=null;
 if(!joint&&(people.size>1||jointReview))pending.push('IRA-individual-household-scope');
 if(joint&&hasIraFacts){
  if(people.size!==2||!jointReview||jointReview.year!==2026||!jointReview.spousesAndOrdinaryJointReturnReviewed||!jointReview.completeContributionsAndEligibleIncomeReviewed||(!jointReview.noQualifiedOrFederalEmployerPlanCoordinationNeededReviewed&&!employerCoordination))pending.push('IRA-joint-scope-and-coordination');
  if(jointReview?.combinedEligibleEarnedIncome.verified&&[...people.values()].every(p=>p.eligibleEarnedIncome.verified)){
   combinedIncome=[...people.values()].reduce((n,p)=>sum(n,p.eligibleEarnedIncome.cents),0);
   if(cents(jointReview.combinedEligibleEarnedIncome.cents)!==combinedIncome)pending.push('IRA-joint-earned-income-reconciliation');
  }else pending.push('IRA-joint-earned-income-review');
 }
 let iraByTaxpayer=[...grouped].map(([id,cash])=>{
  const p=people.get(id)!;
  let deduction=candidatePrIraDeduction({year:2026,age:p.age,eligible:p.eligible,accountType:'pr_deductible',cashContributions:{cents:cash,verified:true},eligibleEarnedIncome:joint?{cents:combinedIncome??0,verified:combinedIncome!==null}:p.eligibleEarnedIncome});
  if(employerCoordination&&deduction!==null){const row=employerCoordination.byTaxpayer.find(p=>p.taxpayerId===id);deduction=row?Math.min(deduction,row.remainingIraCapCents):null;}
  if(deduction===null)pending.push(`IRA-taxpayer-eligibility:${id}`);
  return {taxpayerId:id,contributionsCents:cash,deductionCents:deduction};
 });
 let combinedMaximumDeductionCents:number|null=null;
 if(joint&&hasIraFacts&&combinedIncome!==null&&!pending.some(p=>p.startsWith('IRA-'))){
  const individualCaps=iraByTaxpayer.reduce((n,p)=>sum(n,p.deductionCents!),0);
  combinedMaximumDeductionCents=Math.min(individualCaps,combinedIncome);
  if(individualCaps>combinedIncome||jointReview?.allocation){
   const allocated=new Map<string,number>();
   if(!jointReview?.allocation)pending.push('IRA-joint-allocation-required');
   for(const a of jointReview?.allocation??[]){
    if(!people.has(a.taxpayerId)||allocated.has(a.taxpayerId)||!a.deduction.verified){pending.push('IRA-joint-allocation-evidence');continue;}
    allocated.set(a.taxpayerId,cents(a.deduction.cents));
   }
   if([...allocated].some(([id,amount])=>amount>(iraByTaxpayer.find(p=>p.taxpayerId===id)?.deductionCents??0))||[...allocated.values()].reduce(sum,0)!==combinedMaximumDeductionCents)pending.push('IRA-joint-allocation-reconciliation');
   if(!pending.some(p=>p.startsWith('IRA-')))iraByTaxpayer=iraByTaxpayer.map(p=>({...p,deductionCents:allocated.get(p.taxpayerId)??0}));
  }
 }
 // A partial sum must never look like the final allowable deduction.
 const iraDeductionCents=pending.some(p=>p.startsWith('IRA-'))?null:iraByTaxpayer.reduce((n,p)=>sum(n,p.deductionCents!),0);
 return {year:2026,exemptions,medical,employerCoordination,iraByTaxpayer,combinedMaximumDeductionCents,iraDeductionCents,excludedIraMovementIds:excluded,pending,
  totalDeductionCents:null,estimatedTaxSavingsCents:null,officialTransfers:null,productionEnabled:false as const,filingReady:false as const,
  remaining:['Other A deductions and limitations','Federal-employer/mixed-plan/optional/separate cases outside the reviewed PR route','Official 2026 rounding and mappings','Owner approval']};
}
