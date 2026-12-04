import {pensionCost2026,type PensionCostReview2026} from './pr-2026-pension-cost';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {preparePr2026AnnexWorkpaper} from './pr-2026-annex-workpaper';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,money,safe} from './pr-2026-exact';

export const PR_2026_PENSION_RULES={
 id:'PR-INDIVIDUAL-2026-pension.2',code:PR_2026_CANDIDATE.code,
 section:'1031.02(a)(13)(A)–(D)',ageAtYearEnd:60,
 under60ExemptionCents:1_100_000,age60ExemptionCents:1_500_000,
 status:'pending-owner-approval',productionEnabled:false,
} as const;
export type PensionReviewFacts={
 year:number;completeReceiptsReviewed:boolean;ordinaryNonMilitaryScopeReviewed:boolean;
 persons:{id:string;birthDate:string;participantOnlyReviewed:boolean;costRecoveryReview?:PensionCostReview2026}[];
 receipts:{
  movementId:string;movementVersion:number;personId:string;payerId:string;
  source:'pr-government'|'us-government'|'pr-qualified-employer-plan'|'unverified';
  form:'lifetime'|'five-year-substantially-equal'|'required-minimum'|'lump-sum'|'unknown';
  separationFromEmploymentReviewed:boolean;eligibilityReviewed:boolean;
  /** This first route requires explicit reviewed zero; does not guess annuity basis recovery. */
  taxFreeCostRecovery:ConfirmedMoney;
 }[];
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;

/** H/IE working allocation. Exemption belongs to the participant, not each payer/account.
 * Does not insert pension income: every receipt must already exist in the versioned ledger.
 */
export function preparePr2026Pensions(source:TaxSnapshot,workpaper:ReturnType<typeof preparePr2026AnnexWorkpaper>,f:PensionReviewFacts){
 const pending:string[]=[...workpaper.pending],people=new Map<string,typeof f.persons[number]>(),seen=new Set<string>();
 const costEvidence=new Set<string>();
 const totals=new Map<string,{gross:bigint;withheld:bigint}>();
 const base={...candidateStatus,ruleVersion:PR_2026_PENSION_RULES.id,pending,byPerson:[] as {personId:string;ageAtYearEnd:number;grossCents:number;exemptCents:number;taxableCents:number;withheldCents:number;costRecoveryCents:number;remainingCostCents:number|null}[],grossCents:null as number|null,exemptCents:null as number|null,taxableCents:null as number|null,withheldCents:null as number|null};
 if(source.year!==2026||f.year!==2026||!f.completeReceiptsReviewed||!f.ordinaryNonMilitaryScopeReviewed)pending.push('pension-year-and-completeness');
 for(const p of f.persons){
  if(!p.id.trim()||people.has(p.id)||!validDate(p.birthDate)||p.birthDate>'2026-12-31'||p.birthDate<'1901-01-01'||!p.participantOnlyReviewed)pending.push(`pension-person:${p.id}`);
  people.set(p.id,p);
 }
 const pensionIds=new Set(workpaper.activities.find(b=>b.activity==='pension')?.movementIds??[]);
 for(const r of f.receipts){
  if(seen.has(r.movementId)){pending.push(`pension-duplicate:${r.movementId}`);continue;}seen.add(r.movementId);
  const m=source.movements.find(m=>m.id===r.movementId&&!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-'));
  if(!m||!pensionIds.has(r.movementId)||m.version!==r.movementVersion||!people.has(r.personId)||!r.payerId.trim()){pending.push(`pension-ledger-link:${r.movementId}`);continue;}
  if(!r.eligibilityReviewed||!r.separationFromEmploymentReviewed||!['pr-government','us-government','pr-qualified-employer-plan'].includes(r.source)||!['lifetime','five-year-substantially-equal','required-minimum'].includes(r.form)){pending.push(`pension-eligibility:${r.movementId}`);continue;}
  if(!r.taxFreeCostRecovery.verified||r.taxFreeCostRecovery.cents!==0){pending.push(`pension-cost-recovery-special-review:${r.movementId}`);continue;}
  if(m.grossCents===null||m.withholdingCents===null){pending.push(`pension-gross-withholding:${r.movementId}`);continue;}
  const gross=money(m.grossCents),withheld=money(m.withholdingCents);
  if(withheld>gross){pending.push(`pension-gross-withholding:${r.movementId}`);continue;}
  const t=totals.get(r.personId)??{gross:0n,withheld:0n};t.gross+=gross;t.withheld+=withheld;totals.set(r.personId,t);
 }
 for(const id of pensionIds)if(!seen.has(id))pending.push(`pension-unreviewed-receipt:${id}`);
 if(pending.length)return base;
 const byPerson=[...totals].map(([personId,t])=>{
  const age=2026-Number(people.get(personId)!.birthDate.slice(0,4));
  const limit=BigInt(age>=PR_2026_PENSION_RULES.ageAtYearEnd?PR_2026_PENSION_RULES.age60ExemptionCents:PR_2026_PENSION_RULES.under60ExemptionCents);
  const exempt=t.gross<limit?t.gross:limit;
  const review=people.get(personId)!.costRecoveryReview;
  const result=review?pensionCost2026(source,review,safe(t.gross),safe(exempt)):null;
  if(review){const key=JSON.stringify([review.documentId,review.certificateLineId.trim()]);if(costEvidence.has(key))pending.push('pension-cost-evidence-reuse');costEvidence.add(key);
   const receipts=f.receipts.filter(r=>r.personId===personId);if(new Set(receipts.map(r=>r.payerId)).size!==1||receipts.some(r=>r.form!=='lifetime'))pending.push('pension-cost-single-ordinary-lifetime-plan');
  }
  pending.push(...result?.pending??[]);
  const recovered=result?.recoveryCents??0;
  return {personId,ageAtYearEnd:age,grossCents:safe(t.gross),exemptCents:safe(exempt+BigInt(recovered)),taxableCents:result?.taxableCents??safe(t.gross-exempt),withheldCents:safe(t.withheld),costRecoveryCents:recovered,remainingCostCents:result?.remainingCostCents??null};
 });
 if(pending.length)return base;
 const sum=(key:'grossCents'|'exemptCents'|'taxableCents'|'withheldCents')=>safe(byPerson.reduce((n,p)=>n+BigInt(p[key]),0n));
 return {...base,byPerson,grossCents:sum('grossCents'),exemptCents:sum('exemptCents'),taxableCents:sum('taxableCents'),withheldCents:sum('withheldCents')};
}
