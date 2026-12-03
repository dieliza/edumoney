import {UserInputError} from '../../core/errors';
import {candidateExemptions,candidateMedicalDeduction,candidatePrIraDeduction,type ConfirmedMoney} from './pr-core-candidate';

type ExemptionFacts=Parameters<typeof candidateExemptions>[0];
type IraFacts=Parameters<typeof candidatePrIraDeduction>[0];
export type ReviewedIraContribution={id:string;taxpayerId:string;year:number;cents:number;verified:boolean;kind:'contribution'|'opening-balance'|'return'|'withdrawal'|'correction';accountType:IraFacts['accountType']};
export type IraTaxpayerFacts={id:string;age:number;eligible:boolean|null;eligibleEarnedIncome:ConfirmedMoney};
const cents=(n:number)=>{if(!Number.isSafeInteger(n)||n<0)throw new UserInputError('Importe inválido para la hoja de deducciones.');return n;};
const sum=(a:number,b:number)=>cents(a+cents(b));

/** Schedule A/A1 working facts only. No new eligibility rules, no official field mapping.
 * IRA opening balances and earnings are not contributions. Contributions are aggregated per
 * person across accounts before applying the existing candidate PR limit once.
 */
export function preparePr2026Deductions(input:{
 exemptions:ExemptionFacts;
 medical:{adjustedGrossIncome:ConfirmedMoney;unreimbursedEligibleExpenses:ConfirmedMoney};
 ira:{contributions:ReviewedIraContribution[];taxpayers:IraTaxpayerFacts[]};
}) {
 const pending:string[]=[],seen=new Set<string>();
 const exemptions=candidateExemptions(input.exemptions);
 if(!exemptions)pending.push('A1-dependent-and-exemption-eligibility');
 const medical=candidateMedicalDeduction(input.medical.adjustedGrossIncome,input.medical.unreimbursedEligibleExpenses);
 if(!medical)pending.push('A-medical-eligibility-and-AGI');
 const grouped=new Map<string,number>(),excluded:string[]=[];
 const people=new Map<string,IraTaxpayerFacts>();
 for(const p of input.ira.taxpayers){if(people.has(p.id))throw new UserInputError('Persona repetida en la revisión de IRA.');people.set(p.id,p);}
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
 const iraByTaxpayer=[...grouped].map(([id,cash])=>{
  const p=people.get(id)!;
  const deduction=candidatePrIraDeduction({year:2026,age:p.age,eligible:p.eligible,accountType:'pr_deductible',cashContributions:{cents:cash,verified:true},eligibleEarnedIncome:p.eligibleEarnedIncome});
  if(deduction===null)pending.push(`IRA-taxpayer-eligibility:${id}`);
  return {taxpayerId:id,contributionsCents:cash,deductionCents:deduction};
 });
 // A partial sum must never look like the final allowable deduction.
 const iraDeductionCents=pending.some(p=>p.startsWith('IRA-'))?null:iraByTaxpayer.reduce((n,p)=>sum(n,p.deductionCents!),0);
 return {year:2026,exemptions,medical,iraByTaxpayer,iraDeductionCents,excludedIraMovementIds:excluded,pending,
  totalDeductionCents:null,estimatedTaxSavingsCents:null,officialTransfers:null,productionEnabled:false as const,filingReady:false as const,
  remaining:['Other A deductions and limitations','Spousal and combined IRA eligibility review','Official 2026 rounding and mappings','Owner approval']};
}
