import {compareCapitalPreference2026} from './pr-2026-capital-preference';
import {preparePr2026IraCompensation,type IraCompensationReview} from './pr-2026-ira-compensation';
import type {ConfirmedMoney,CoreCandidateInput,CoreCandidateResult,ExactCents} from './pr-core-candidate';
import {simulatePrCoreCandidate} from './pr-core-candidate';
import {preparePr2026ControlledCase} from './pr-2026-preparation';
import {preparePr2026Deductions} from './pr-2026-deduction-workpaper';
import {preparePr2026SeparateMortgage,type SeparateMortgageFacts} from './pr-2026-separate-mortgage';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,rational,exact,plus,minus,maximum,money,safe,parseExact} from './pr-2026-exact';

type JointInput=Parameters<typeof preparePr2026ControlledCase>[0];
export const PR_2026_MARRIED_RULES={id:'PR-2026-married.13',code:PR_2026_CANDIDATE.code,
 sections:['1021.03(a)(1)–(6)','1061.01(b)(2)(B)','1033.15(a)(1)(E)','1033.15(a)(10)','1033.18'],
 status:'owner-authorized-reviewed-ordinary-cases'} as const;
export type Married2026Facts={year:number;mode:'optional-joint'|'separate';filers:[string,string];
 livingTogetherAtYearEndAndElectionReviewed:boolean;ordinaryFullYearPrScopeAndCompleteIncomeReviewed:boolean;
 incomes:{movementId:string;movementVersion:number;documentId:string;documentVersion:number;certificateLineId:string;
  kind:'salary'|'ordinary-interest'|'business'|'pension'|'ordinary-retirement'|'ordinary-capital';ownerId:string|null;taxableAgi:ConfirmedMoney;taxYearNatureAndNoPreferentialRateReviewed:boolean;capitalPreferentialComparisonReviewed?:boolean}[];
 separateMortgageReview?:SeparateMortgageFacts;
 iraCompensationReview?:IraCompensationReview;
 studentInterestOwners:{claimId:string;filerId:string;ownershipReviewed:boolean}[];
 people:{filerId:string;qualifyingVeteran:boolean;eligibilityReviewed:boolean;
  alternativeNet:ConfirmedMoney|null;alternativeForeignCredit:ConfirmedMoney|null}[];
};
const half=(v:ExactCents)=>{const x=parseExact(v);return rational(x.n,x.d*2n);};
/** Allocation/regular tax candidate for ordinary salary, qualifying pensions, ordinary-rate interest or reviewed sole-owner K/M businesses.
 * Joint workpapers establish supported deductions BEFORE division. Separate returns use
 * individual IRA income limits; they never use a spouse's income as their own IRA basis.
 * Used by the reviewed estimate. No official 2026 form mapping or ledger writes.
 */
export function preparePr2026MarriedCase(joint:JointInput,f:Married2026Facts){
 const separate=f.mode==='separate';
 const input=joint.marriedBusinesses?{...joint,marriedBusinesses:{...joint.marriedBusinesses,filingMode:f.mode}}:joint;
 const workpaper=preparePr2026ControlledCase(separate?{...input,personalScheduleA:joint.personalScheduleA?{...joint.personalScheduleA,claims:joint.personalScheduleA.claims.filter(c=>c.kind!=='mortgage-interest')}:undefined,deductions:{...joint.deductions,ira:{taxpayers:[],contributions:[]}}}:input);
 const pending=workpaper.pending.filter(p=>!['capital-preference-official-proportion-rounding','capital-preference-official-rounding'].includes(p));
 if(!separate&&f.separateMortgageReview)pending.push('married-separate-mortgage-review-in-CO');
 const base={...candidateStatus,year:2026,mode:f.mode,ruleVersion:PR_2026_MARRIED_RULES.id,pending,sourceFingerprint:JSON.stringify(joint.source),withholdingEvidence:[] as {documentId:string;filerId:string;amount:ExactCents}[],workpaper:{...workpaper,core:null},
  iraByTaxpayer:[] as {taxpayerId:string;contributionsCents:number;deductionCents:number|null}[],
  columns:[] as {filerId:string;withholdingForReview:ExactCents;grossForReduction:ExactCents;adjustedGrossIncome:ExactCents;sharedDeduction:ExactCents;mortgageDeduction:ExactCents;individualDeductionCents:number;dependentExemption:ExactCents;personalExemptionCents:number;veteranExemptionCents:number;taxableNet:ExactCents;core:CoreCandidateResult|null}[],combinedLiabilityBeforeOtherCredits:null as ExactCents|null};
 const filers=new Set(f.filers);
 if(joint.personalScheduleA?.claims.some(c=>c.kind==='mortgage-interest'&&c.nonBorrowerReview&&!filers.has(c.nonBorrowerReview.claimantId)))pending.push('married-nonborrower-owner');
 if(f.year!==2026||!['optional-joint','separate'].includes(f.mode)||filers.size!==2||f.filers.some(id=>!id.trim())||!f.livingTogetherAtYearEndAndElectionReviewed||!f.ordinaryFullYearPrScopeAndCompleteIncomeReviewed||joint.deductions.exemptions.status!=='joint')pending.push('married-scope-election-and-filers');
 if(!joint.facts.regularForeignCredit?.verified||joint.facts.regularForeignCredit.cents!==0)pending.push('married-foreign-credit-allocation-review');
 if(joint.businessAdjustments||joint.previousAlternativeCreditReview||joint.foreignCreditReview)pending.push('married-special-income-credit-scope-review');
 if(joint.facts.otherAllowedPersonalDeductions.cents!==0||!joint.facts.otherAllowedPersonalDeductions.verified)pending.push('married-generic-deduction-allocation');
 const people=new Map<string,Married2026Facts['people'][number]>();
 for(const p of f.people){if(!filers.has(p.filerId)||people.has(p.filerId)||!p.eligibilityReviewed)pending.push('married-person-review');people.set(p.filerId,p);}
 if(people.size!==2||f.people.length!==2||f.people.filter(p=>p.qualifyingVeteran).length!==joint.deductions.exemptions.qualifyingVeterans)pending.push('married-person-veteran-reconciliation');
 const agi=new Map(f.filers.map(id=>[id,rational(0n)])),gross=new Map(f.filers.map(id=>[id,rational(0n)]));
 const allocatedBusiness=workpaper.marriedBusinesses;
 if(joint.marriedBusinesses&&(joint.marriedBusinesses.filers.some(id=>!filers.has(id))||joint.marriedBusinesses.filers.length!==2))pending.push('married-business-filers');
 if(allocatedBusiness)for(const row of allocatedBusiness.byFiler){
  if(filers.has(row.filerId)&&row.result.adjustedGrossCandidateCents!==null&&row.result.grossForReductionCents!==null){agi.set(row.filerId,rational(money(row.result.adjustedGrossCandidateCents)));gross.set(row.filerId,rational(money(row.result.grossForReductionCents)));}
 }
 const withholding=new Map(f.filers.map(id=>[id,rational(0n)]));
 const allocatedPension=workpaper.pensions;
 if(allocatedPension?.byPerson.some(p=>!filers.has(p.personId)))pending.push('married-pension-owner');
 if(allocatedPension)for(const p of allocatedPension.byPerson)if(filers.has(p.personId)){agi.set(p.personId,plus(agi.get(p.personId)!,rational(money(p.taxableCents))));gross.set(p.personId,plus(gross.get(p.personId)!,rational(money(p.taxableCents))));}
 const salaryByFiler=new Map(f.filers.map(id=>[id,0n]));
 const seen=new Set<string>(),lines=new Set<string>();let householdAgi=allocatedBusiness?.byFiler.reduce((n,p)=>n+money(p.result.adjustedGrossCandidateCents??0),0n)??0n;householdAgi+=BigInt(allocatedPension?.taxableCents??0);
 for(const row of f.incomes){
  const key=JSON.stringify([row.documentId,row.certificateLineId]);
  if(seen.has(row.movementId)||!row.certificateLineId.trim()||lines.has(key)||(!row.taxYearNatureAndNoPreferentialRateReviewed&&!(row.kind==='ordinary-capital'&&row.capitalPreferentialComparisonReviewed&&joint.source.reviewedCapitalIncomeViews?.some(v=>v.movementId===row.movementId&&v.movementVersion===row.movementVersion&&(v.longTermGainCents??0)>0)))||!row.taxableAgi.verified||!['salary','ordinary-interest','business','pension','ordinary-retirement','ordinary-capital'].includes(row.kind)){pending.push('married-income-identity-review');continue;}seen.add(row.movementId);lines.add(key);
  const records=joint.source.movements.filter(m=>m.id===row.movementId&&!m.deletedAt&&m.kind==='income'&&/^2026-\d{2}-\d{2}$/.test(m.date));
  const m=records[0],docs=joint.source.documents.filter(d=>d.id===row.documentId&&!d.deletedAt);
  const reviews=joint.source.entries.filter(e=>e.movementId===row.movementId&&e.year===2026&&e.sourceVersion===row.movementVersion&&['received','corrected'].includes(e.status));
  if(records.length!==1||m.version!==row.movementVersion||docs.length!==1||docs[0].version!==row.documentVersion||(docs[0].movementId!==null&&docs[0].movementId!==m.id)||joint.source.documents.some(d=>d.supersedesId===row.documentId&&!d.deletedAt)||reviews.length!==1||reviews[0].classification!==(row.kind==='salary'?'salary':'other_income')||m.grossCents===null||m.withholdingCents===null){pending.push('married-current-income-evidence');continue;}
  const amount=money(row.taxableAgi.cents),reported=money(m.grossCents);
  if(amount>reported||(['ordinary-interest','ordinary-capital'].includes(row.kind)?row.ownerId!==null:!filers.has(row.ownerId??''))){pending.push('married-income-owner-or-basis');continue;}
  for(const id of f.filers){const share=row.kind==='ordinary-interest'||row.kind==='ordinary-capital'&&row.ownerId===null?rational(1n,2n):rational(row.ownerId===id?1n:0n);const attributed=rational(money(m.withholdingCents)*share.n,share.d);withholding.set(id,plus(withholding.get(id)!,attributed));if(share.n)base.withholdingEvidence.push({documentId:row.documentId,filerId:id,amount:exact(attributed)});}
  if(row.kind==='pension'){
   const receipts=joint.pensions?.receipts.filter(r=>r.movementId===row.movementId)??[];
   if(!allocatedPension||receipts.length!==1||receipts[0].personId!==row.ownerId||amount!==reported)pending.push('married-pension-income-reconciliation');
   continue;
  }
  if(joint.pensions&&joint.assignments.some(a=>a.movementId===row.movementId&&a.activity==='pension'))pending.push('married-pension-income-kind');
  if(row.kind==='business'){
   const ownership=joint.marriedBusinesses?.movements.filter(r=>r.movementId===row.movementId)??[];
   if(!allocatedBusiness||ownership.length!==1||ownership[0].filerId!==row.ownerId||amount!==reported)pending.push('married-business-income-reconciliation');
   continue;
  }
  if(joint.marriedBusinesses&&joint.assignments.some(a=>a.movementId===row.movementId&&['K','M'].includes(a.activity)))pending.push('married-business-income-kind');
  if(joint.assignments.some(a=>a.movementId===row.movementId&&a.activity==='ordinary-retirement')&&(row.kind!=='ordinary-retirement'||amount!==reported))pending.push('married-IRA-ordinary-income-kind');
  if((row.kind==='ordinary-capital'||joint.assignments.some(a=>a.movementId===row.movementId&&a.activity==='ordinary-capital'))&&(row.kind!=='ordinary-capital'||amount!==reported||!joint.assignments.some(a=>a.movementId===row.movementId&&a.activity==='ordinary-capital')||!joint.source.reviewedCapitalIncomeViews?.some(v=>v.movementId===row.movementId&&v.movementVersion===row.movementVersion&&v.gainCents===row.taxableAgi.cents)))pending.push('capital-short-married-kind');
  if(row.kind==='salary')salaryByFiler.set(row.ownerId!,salaryByFiler.get(row.ownerId!)!+amount);
  householdAgi+=amount;
  for(const id of f.filers){const share=row.kind==='ordinary-interest'||row.kind==='ordinary-capital'&&row.ownerId===null?rational(1n,2n):rational(row.ownerId===id?1n:0n);agi.set(id,plus(agi.get(id)!,rational(amount*share.n,share.d)));gross.set(id,plus(gross.get(id)!,rational(reported*share.n,share.d)));}
 }
 if(joint.source.movements.some(m=>!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-')&&!seen.has(m.id)))pending.push('married-incomplete-income-allocation');
 if(!joint.facts.adjustedGrossIncome.verified||householdAgi!==money(joint.facts.adjustedGrossIncome.cents))pending.push('married-AGI-reconciliation');
 const mortgage=workpaper.personalScheduleA?.mortgage??exact(rational(0n)),charity=workpaper.personalScheduleA?.charity??exact(rational(0n));
 const separateMortgage=separate?preparePr2026SeparateMortgage(joint.source,workpaper.annexes,joint.personalScheduleA,f.filers,new Map([...agi].map(([id,v])=>[id,exact(v)])),f.separateMortgageReview):null;
 if(separateMortgage){pending.push(...separateMortgage.pending);const otherEvidence=[...(workpaper.personalScheduleA?.usedDocumentIds??[]),...(workpaper.studentPrincipal?.usedDocumentIds??[]),...(workpaper.education?.usedDocumentIds??[]),...(workpaper.casualties?.usedDocumentIds??[])];if(separateMortgage.usedDocumentIds.some(id=>otherEvidence.includes(id)))pending.push('separate-mortgage-cross-deduction-evidence-reuse');}
 let shared=half(mortgage);shared=plus(shared,half(charity));
 if(workpaper.deductions.medical)shared=plus(shared,half(workpaper.deductions.medical));
 if(workpaper.casualties?.additionalDeduction)shared=plus(shared,half(workpaper.casualties.additionalDeduction));
 const individual=new Map(f.filers.map(id=>[id,0n]));
 const addIndividual=(id:string,cents:number)=>{if(!filers.has(id)){pending.push('married-individual-deduction-owner');return;}individual.set(id,individual.get(id)!+money(cents));};
 if(joint.deductions.ira.employerPlanReview?.people.some(p=>!filers.has(p.taxpayerId))||joint.educationReview?.filers.some(id=>!filers.has(id))||joint.studentPrincipalReview?.filers.some(p=>!filers.has(p.id)))pending.push('married-individual-deduction-owner');
 const iraCompensation=f.iraCompensationReview?preparePr2026IraCompensation(joint.source,f.filers.map(id=>({taxpayerId:id,salaryCents:safe(salaryByFiler.get(id)!),adjustedBusinessIncomeCents:allocatedBusiness?.byFiler.find(p=>p.filerId===id)?.result.adjustedGrossCandidateCents??0,businesses:allocatedBusiness?.byFiler.find(p=>p.filerId===id)?.result.businesses??[]})),f.iraCompensationReview):null;
 if(iraCompensation)pending.push(...iraCompensation.pending);
 for(const p of joint.deductions.ira.taxpayers){
  const earned=iraCompensation?.byTaxpayer.find(row=>row.taxpayerId===p.id)?.eligibleEarnedIncomeCents??safe(salaryByFiler.get(p.id)??0n);
  if(p.eligibleEarnedIncome.verified&&money(p.eligibleEarnedIncome.cents)>money(earned))pending.push('married-IRA-earned-income-reconciliation');
 }

 if(joint.deductions.ira.taxpayers.some(p=>!filers.has(p.id)))pending.push('married-IRA-owner');
 if(separate){
  for(const id of f.filers){
   const planReview=joint.deductions.ira.employerPlanReview;
   const d=preparePr2026Deductions({source:joint.source,exemptions:{status:'individual',fullDependents:0,sharedDependents:0,qualifyingVeterans:0,eligibilityReviewed:true},medical:{adjustedGrossIncome:{cents:0,verified:true},unreimbursedEligibleExpenses:{cents:0,verified:true}},ira:{taxpayers:joint.deductions.ira.taxpayers.filter(p=>p.id===id),contributions:joint.deductions.ira.contributions.filter(c=>c.taxpayerId===id),employerPlanReview:planReview?{...planReview,people:planReview.people.filter(p=>p.taxpayerId===id)}:undefined}});
   pending.push(...d.pending);base.iraByTaxpayer.push(...d.iraByTaxpayer);const deductionEvidence=[...(workpaper.personalScheduleA?.usedDocumentIds??[]),...(workpaper.education?.usedDocumentIds??[]),...(workpaper.studentPrincipal?.usedDocumentIds??[]),...(workpaper.casualties?.usedDocumentIds??[]),...(separateMortgage?.usedDocumentIds??[])];if(d.employerCoordination?.usedDocumentIds.some(id=>deductionEvidence.includes(id)))pending.push('IRA-employer-certificate-deduction-double-use-review');if(d.iraDeductionCents!==null)addIndividual(id,d.iraDeductionCents);
  }
 }else{base.iraByTaxpayer.push(...workpaper.deductions.iraByTaxpayer);for(const row of workpaper.deductions.iraByTaxpayer)if(row.deductionCents!==null)addIndividual(row.taxpayerId,row.deductionCents);}
 if(joint.deductions.ira.contributions.some(c=>c.year===2026&&!filers.has(c.taxpayerId)&&c.kind!=='opening-balance'))pending.push('married-IRA-owner');
 for(const row of workpaper.education?.byFiler??[])addIndividual(row.filerId,row.cents);
 for(const row of workpaper.studentPrincipal?.byFiler??[]){if(row.deduction.denominator!=='1')pending.push('married-official-rounding-required');else addIndividual(row.filerId,safe(BigInt(row.deduction.numerator)));}
 const claims=joint.personalScheduleA?.claims.filter(c=>c.kind==='student-interest')??[],ownerClaims=new Set<string>();
 for(const o of f.studentInterestOwners){const c=claims.find(c=>c.id===o.claimId);if(!c||ownerClaims.has(o.claimId)||!filers.has(o.filerId)||!o.ownershipReviewed){pending.push('married-student-interest-owner');continue;}ownerClaims.add(o.claimId);addIndividual(o.filerId,c.amount.cents);}
 if(claims.some(c=>!ownerClaims.has(c.id)))pending.push('married-student-interest-owner');
 const exemptions=workpaper.deductions.exemptions;
 if(pending.length||!exemptions)return {...base,pending:[...new Set(pending)]};
 const dependents=rational(BigInt(exemptions.dependentCents),2n);
 const columns=f.filers.map(id=>{const p=people.get(id)!,personal=PR_2026_CANDIDATE.exemptions.individualCents,veteran=p.qualifyingVeteran?PR_2026_CANDIDATE.exemptions.veteranCents:0;
  const ownMortgage=separateMortgage?.byFiler.find(p=>p.filerId===id)?.deduction??exact(rational(0n));
  const net=maximum(rational(0n),minus(minus(minus(minus(agi.get(id)!,shared),parseExact(ownMortgage)),rational(individual.get(id)!+BigInt(personal+veteran))),dependents));
  let core:CoreCandidateResult|null=null;
  const longGain=rational((joint.source.reviewedCapitalIncomeViews??[]).reduce((n,v)=>n+BigInt(v.longTermGainCents??0),0n),2n);
  if([agi.get(id)!,gross.get(id)!,shared,parseExact(ownMortgage),dependents,net,longGain].some(v=>v.d!==1n))pending.push('married-official-rounding-required');
  else {const onlySalary=!allocatedBusiness?.byFiler.some(p=>p.filerId===id)&&f.incomes.every(r=>r.kind==='salary'||r.kind==='pension'||(['ordinary-retirement','ordinary-capital'].includes(r.kind)&&r.taxableAgi.verified&&r.taxableAgi.cents===0)||(['business','ordinary-retirement','ordinary-capital'].includes(r.kind)&&r.ownerId!==null&&r.ownerId!==id));const facts:CoreCandidateInput={year:2026,fullYearPrResident:joint.facts.fullYearPrResident,scopeReviewed:joint.facts.scopeReviewed,method:'regular',taxableNet:{cents:safe(net.n),verified:true},grossForReduction:{cents:safe(gross.get(id)!.n),verified:true},personalAndDependentExemptions:{cents:safe(BigInt(personal)+dependents.n),verified:true},onlySalaryOrQualifyingPension:onlySalary,regularForeignCredit:{cents:0,verified:true},alternativeNet:p.alternativeNet,alternativeForeignCredit:p.alternativeForeignCredit};
   core=simulatePrCoreCandidate(facts);if(core.status!=='candidate-computed')pending.push(...core.pending);
   if(longGain.n>0n){const comparison=compareCapitalPreference2026(facts,safe(agi.get(id)!.n),safe(longGain.n),safe(shared.n+individual.get(id)!+parseExact(ownMortgage).n),safe(BigInt(personal+veteran)+dependents.n));pending.push(...comparison.pending);if(!comparison.pending.length)core=comparison.core;}
  }
  return {filerId:id,withholdingForReview:exact(withholding.get(id)!),grossForReduction:exact(gross.get(id)!),adjustedGrossIncome:exact(agi.get(id)!),sharedDeduction:exact(shared),mortgageDeduction:ownMortgage,individualDeductionCents:safe(individual.get(id)!),dependentExemption:exact(dependents),personalExemptionCents:personal,veteranExemptionCents:veteran,taxableNet:exact(net),core};
 });
 // CO sums the two liabilities. Separate returns retain distinct amounts and no joint balance.
 const combined=!separate&&!pending.length?exact(columns.reduce((sum,c)=>plus(sum,parseExact(c.core!.exact.liabilityBeforeOtherCredits!)),rational(0n))):null;
 return {...base,separateMortgage,iraCompensation,columns,combinedLiabilityBeforeOtherCredits:combined,pending:[...new Set(pending)]};
}
