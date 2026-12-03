import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney,ExactCents} from './pr-core-candidate';
import type {preparePr2026AnnexWorkpaper} from './pr-2026-annex-workpaper';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,money,safe,rational,exact,plus,minimum} from './pr-2026-exact';

export const PR_2026_SPECIAL_DEDUCTION_RULES={id:'PR-INDIVIDUAL-2026-special-A.1',code:PR_2026_CANDIDATE.code,
 student:{section:'1033.15(a)(5); Ley 24-2015 art.5',bachelorBps:2500,postgraduateBps:5000,annualCapCents:500_000,maxYears:10},
 casualty:{section:'1033.15(a)(10)',householdCapCents:500_000,carryYears:2},status:'pending-owner-approval'} as const;
const documentCurrent=(source:TaxSnapshot,id:string,version:number)=>source.documents.some(d=>d.id===id&&d.version===version&&!d.deletedAt)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt);
export type StudentPrincipalFacts={year:number;filingStatus:'individual'|'joint';completeHistoryAndPaymentsReviewed:boolean;
 filers:{id:string;citizenPrResidentGraduateAndPSLFResponseReviewed:boolean;priorYearsUsed:number[]}[];
 payments:{id:string;filerId:string;movementId:string;movementVersion:number;documentId:string;documentVersion:number;principal:ConfirmedMoney;degree:'bachelor'|'postgraduate';monthlyEligibleFederalLoanAndFullTimePrEmployerAtPaymentReviewed:boolean}[]};
/** Special principal benefit is distinct from ordinary interest; no automatic PSLF eligibility. */
export function preparePr2026StudentPrincipal(source:TaxSnapshot,workpaper:ReturnType<typeof preparePr2026AnnexWorkpaper>,f:StudentPrincipalFacts){
 const pending:string[]=[],people=new Map<string,typeof f.filers[number]>(),seen=new Set<string>(),movements=new Set<string>(),totals=new Map<string,ReturnType<typeof rational>>();
 const base={...candidateStatus,ruleVersion:PR_2026_SPECIAL_DEDUCTION_RULES.id,pending,additionalDeduction:null as ExactCents|null,byFiler:[] as {filerId:string;deduction:ExactCents;yearsUsedAfter:number}[],usedMovementIds:[] as string[],usedDocumentIds:[] as string[]};
 if(source.year!==2026||f.year!==2026||!f.completeHistoryAndPaymentsReviewed||!['individual','joint'].includes(f.filingStatus)||f.filers.length!==(f.filingStatus==='joint'?2:1))pending.push('student-principal-scope-history');
 for(const p of f.filers){if(!p.id.trim()||people.has(p.id)||!p.citizenPrResidentGraduateAndPSLFResponseReviewed||new Set(p.priorYearsUsed).size!==p.priorYearsUsed.length||p.priorYearsUsed.length>10||p.priorYearsUsed.some(y=>!Number.isInteger(y)||y<2015||y>=2026))pending.push(`student-principal-filer:${p.id}`);people.set(p.id,p);}
 for(const p of f.payments){
  if(!p.id.trim()||seen.has(p.id)||movements.has(p.movementId)||!people.has(p.filerId)||!p.principal.verified||!p.monthlyEligibleFederalLoanAndFullTimePrEmployerAtPaymentReviewed||!['bachelor','postgraduate'].includes(p.degree)){pending.push(`student-principal-payment:${p.id}`);continue;}seen.add(p.id);movements.add(p.movementId);
  const m=source.movements.find(m=>m.id===p.movementId&&!m.deletedAt);
  if(!m||source.movements.filter(row=>row.id===p.movementId&&!row.deletedAt).length!==1||source.documents.some(d=>d.id===p.documentId&&d.movementId!==null&&d.movementId!==p.movementId)||m.version!==p.movementVersion||!/^2026-\d{2}-\d{2}$/.test(m.date)||!Number.isFinite(Date.parse(m.date+'T00:00:00Z'))||new Date(m.date+'T00:00:00Z').toISOString().slice(0,10)!==m.date||!['debt_payment','expense'].includes(m.kind)||!documentCurrent(source,p.documentId,p.documentVersion)){pending.push(`student-principal-current-evidence:${p.id}`);continue;}
  const principal=money(p.principal.cents);if(principal>money(m.amountCents)){pending.push(`student-principal-exceeds-payment:${p.id}`);continue;}
  if(workpaper.activities.some(b=>!['salary','pension'].includes(b.activity)&&b.movementIds.includes(m.id))){pending.push(`student-principal-business-double-use:${p.id}`);continue;}
  const rate=p.degree==='bachelor'?PR_2026_SPECIAL_DEDUCTION_RULES.student.bachelorBps:PR_2026_SPECIAL_DEDUCTION_RULES.student.postgraduateBps;
  totals.set(p.filerId,plus(totals.get(p.filerId)??rational(0n),rational(principal*BigInt(rate),10000n)));
 }
 if(pending.length)return base;
 let total=rational(0n);const usedPeople=new Set<string>();
 const byFiler=[...totals].map(([filerId,value])=>{const history=people.get(filerId)!.priorYearsUsed;const deduction=history.length>=PR_2026_SPECIAL_DEDUCTION_RULES.student.maxYears?rational(0n):minimum(value,rational(BigInt(PR_2026_SPECIAL_DEDUCTION_RULES.student.annualCapCents)));if(deduction.n>0n)usedPeople.add(filerId);total=plus(total,deduction);return {filerId,deduction:exact(deduction),yearsUsedAfter:history.length+(deduction.n>0n?1:0)};});
 return {...base,additionalDeduction:exact(total),byFiler,usedMovementIds:f.payments.filter(p=>usedPeople.has(p.filerId)).map(p=>p.movementId),usedDocumentIds:[...new Set(f.payments.filter(p=>usedPeople.has(p.filerId)).map(p=>p.documentId))]};
}

export type CasualtyFacts={year:number;filingStatus:'individual'|'joint';ordinaryScopeAndValuationReviewed:boolean;
 claims:{id:string;kind:'principal-residence'|'household';originYear:number;allocationOrder:number;documentId:string;documentVersion:number;valuationLineId:string;originalUninsuredEligibleLoss:ConfirmedMoney;previouslyUsed:ConfirmedMoney;valuationExclusionsAndFinalCompensationReviewed:boolean;primaryResidenceAtEventReviewed:boolean;governorDesignationAndTimelyApprovedAssistanceReviewed:boolean;officialDesignationUrl:string|null}[]};
const official=(url:string|null)=>{try{const u=new URL(url??'');return u.protocol==='https:'&&(u.hostname.endsWith('.pr.gov')||u.hostname==='pr.gov');}catch{return false;}};
/** Uses independently reviewed uninsured loss valuation, not purchase price or an invented expense.
 * Household carryforward is two years, capped collectively; residence losses have no assumed carry.
 */
export function preparePr2026Casualties(source:TaxSnapshot,f:CasualtyFacts){
 const pending:string[]=[],ids=new Set<string>(),orders=new Set<number>(),lines=new Set<string>();
 const base={...candidateStatus,ruleVersion:PR_2026_SPECIAL_DEDUCTION_RULES.id,pending,additionalDeduction:null as ExactCents|null,allocations:[] as {id:string;deductionCents:number;remainingCents:number;expiresYear:number|null}[],usedDocumentIds:[] as string[]};
 if(source.year!==2026||f.year!==2026||!f.ordinaryScopeAndValuationReviewed||!['individual','joint'].includes(f.filingStatus))pending.push('casualty-scope-valuation');
 const accepted:typeof f.claims=[];
 for(const c of f.claims){
  const line=JSON.stringify([c.documentId,c.valuationLineId]);
  if(!c.id.trim()||!c.valuationLineId.trim()||lines.has(line)||ids.has(c.id)||orders.has(c.allocationOrder)||!Number.isSafeInteger(c.allocationOrder)||!['principal-residence','household'].includes(c.kind)||!documentCurrent(source,c.documentId,c.documentVersion)||!c.originalUninsuredEligibleLoss.verified||!c.previouslyUsed.verified||!c.valuationExclusionsAndFinalCompensationReviewed||!c.primaryResidenceAtEventReviewed){pending.push(`casualty-claim:${c.id}`);continue;}ids.add(c.id);orders.add(c.allocationOrder);lines.add(line);
  const original=money(c.originalUninsuredEligibleLoss.cents),used=money(c.previouslyUsed.cents);
  if(used>original||!Number.isInteger(c.originYear)||c.originYear<2024||c.originYear>2026||(c.kind==='principal-residence'&&(c.originYear!==2026||used!==0n))){pending.push(`casualty-history:${c.id}`);continue;}
  if(c.kind==='household'&&(!c.governorDesignationAndTimelyApprovedAssistanceReviewed||!official(c.officialDesignationUrl))){pending.push(`casualty-official-disaster-evidence:${c.id}`);continue;}
  accepted.push(c);
 }
 if(pending.length)return base;
 let householdRemaining=BigInt(PR_2026_SPECIAL_DEDUCTION_RULES.casualty.householdCapCents),total=0n;const documents=new Set<string>();
 const allocations=accepted.sort((a,b)=>a.allocationOrder-b.allocationOrder).map(c=>{const available=money(c.originalUninsuredEligibleLoss.cents)-money(c.previouslyUsed.cents);const deduction=c.kind==='household'?(available<householdRemaining?available:householdRemaining):available;if(c.kind==='household')householdRemaining-=deduction;total+=deduction;if(deduction>0n)documents.add(c.documentId);return {id:c.id,deductionCents:safe(deduction),remainingCents:c.kind==='household'?safe(available-deduction):0,expiresYear:c.kind==='household'?c.originYear+PR_2026_SPECIAL_DEDUCTION_RULES.casualty.carryYears:null};});
 return {...base,additionalDeduction:exact(rational(total)),allocations,usedDocumentIds:[...documents]};
}
