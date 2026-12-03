import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {candidateStatus,money,safe} from './pr-2026-exact';

export const PR_2026_EDUCATION_RULES={
 id:'PR-INDIVIDUAL-2026-education.1',code:PR_2026_CANDIDATE.code,
 sections:['1033.15(a)(8)(A)–(F)','1081.05'],
 source:'https://hacienda.pr.gov/publicaciones/boletin-informativo-de-rentas-internas-num-26-06-bi-ri-26-06',
 annualLimitPerBeneficiaryCents:100_000,ineligibleAgeInYear:26,
 maxConsanguinityDegree:3,maxAffinityDegree:2,status:'pending-owner-approval',productionEnabled:false,
} as const;
export type EducationFacts={
 year:number;filingStatus:'individual'|'joint';filers:string[];
 completeBeneficiaryAccountsAndRegistrationOrderReviewed:boolean;
 beneficiaries:{id:string;birthDate:string;relations:{filerId:string;kind:'child'|'consanguinity'|'affinity'|'unverified';degree:number;verified:boolean}[]}[];
 accounts:{id:string;beneficiaryId:string;kind:'pr-educational'|'mi-futuro'|'other';qualificationReviewed:boolean}[];
 events:{
  id:string;accountId:string;registrationOrder:number;kind:'cash-contribution'|'opening-balance'|'earnings'|'government-initial'|'rollover'|'withdrawal'|'correction';
  /** External means institution-certified aggregate evidence already held by this user, not another user's ledger. */
  owner:'filer'|'external-certified';filerId:string|null;movementId:string|null;movementVersion:number|null;
  documentId:string;documentVersion:number;certificateLineId:string;
  amount:ConfirmedMoney;eligibleCashBeforeAnnualLimit:ConfirmedMoney;
  institutionCertificationAndTaxYearReviewed:boolean;personalCashNotAlreadyDeductedReviewed:boolean;
 }[];
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;

/** Read-only annual allocation. Limit belongs to beneficiary across accounts/contributors.
 * No account creation or financial transfers. Own contributions must already be asset transfers.
 * No identities or financial records of other EduMoney users are fetched or inferred.
 */
export function preparePr2026Education(source:TaxSnapshot,f:EducationFacts){
 const pending:string[]=[],filers=new Set(f.filers),beneficiaries=new Map<string,typeof f.beneficiaries[number]>(),accounts=new Map<string,typeof f.accounts[number]>();
 const base={...candidateStatus,ruleVersion:PR_2026_EDUCATION_RULES.id,pending,deductionCents:null as number|null,byFiler:[] as {filerId:string;cents:number}[],byBeneficiary:[] as {beneficiaryId:string;eligibleCashCents:number;allocatedTotalCents:number;filerDeductionCents:number;remainingLimitCents:number}[],allocations:[] as {eventId:string;beneficiaryId:string;owner:'filer'|'external-certified';filerId:string|null;deductibleCents:number}[],excludedEventIds:[] as string[],usedMovementIds:[] as string[],usedDocumentIds:[] as string[]};
 if(source.year!==2026||f.year!==2026||!f.completeBeneficiaryAccountsAndRegistrationOrderReviewed||!['individual','joint'].includes(f.filingStatus)||filers.size!==f.filers.length||f.filers.length!==(f.filingStatus==='joint'?2:1)||f.filers.some(id=>!id.trim()))pending.push('education-year-filers-and-completeness');
 for(const b of f.beneficiaries){
  if(!b.id.trim()||beneficiaries.has(b.id)||!validDate(b.birthDate)||b.birthDate>'2026-12-31')pending.push(`education-beneficiary:${b.id}`);
  beneficiaries.set(b.id,b);
 }
 for(const a of f.accounts){
  if(!a.id.trim()||accounts.has(a.id)||!beneficiaries.has(a.beneficiaryId)||!['pr-educational','mi-futuro'].includes(a.kind)||!a.qualificationReviewed)pending.push(`education-account:${a.id}`);
  accounts.set(a.id,a);
 }
 const ids=new Set<string>(),lines=new Set<string>(),movements=new Set<string>(),orders=new Set<string>(),excluded:string[]=[];
 const accepted:{event:typeof f.events[number];beneficiaryId:string;eligible:bigint}[]=[];
 for(const e of f.events){
  const a=accounts.get(e.accountId),b=a?beneficiaries.get(a.beneficiaryId):null;
  const line=JSON.stringify([e.documentId,e.certificateLineId]);
  const order=JSON.stringify([a?.beneficiaryId,e.registrationOrder]);
  if(!e.id.trim()||ids.has(e.id)||!a||!b||!e.certificateLineId.trim()||lines.has(line)||!Number.isSafeInteger(e.registrationOrder)||e.registrationOrder<0||orders.has(order)){pending.push(`education-event-identity-order:${e.id}`);continue;}
  ids.add(e.id);lines.add(line);orders.add(order);
  const doc=source.documents.find(d=>d.id===e.documentId&&d.version===e.documentVersion&&!d.deletedAt);
  if(!doc||source.documents.some(d=>d.supersedesId===e.documentId&&!d.deletedAt)||!e.institutionCertificationAndTaxYearReviewed||!e.amount.verified||!e.eligibleCashBeforeAnnualLimit.verified){pending.push(`education-certificate:${e.id}`);continue;}
  const amount=money(e.amount.cents),eligible=money(e.eligibleCashBeforeAnnualLimit.cents);
  if(eligible>amount){pending.push(`education-certified-cash-exceeds-payment:${e.id}`);continue;}
  if(e.kind==='cash-contribution'&&eligible!==amount){pending.push(`education-insurance-or-partial-eligibility-review:${e.id}`);continue;}
  if(e.owner==='external-certified'){
   if(e.filerId!==null||e.movementId!==null||e.movementVersion!==null){pending.push(`education-external-privacy-scope:${e.id}`);continue;}
  }else if(e.owner==='filer'){
   if(e.filerId===null||!filers.has(e.filerId)){pending.push(`education-filer-payment:${e.id}`);continue;}
   if(e.movementId!==null){
    if(movements.has(e.movementId)||source.movements.filter(m=>m.id===e.movementId&&!m.deletedAt).length!==1||!source.movements.some(m=>m.id===e.movementId&&m.version===e.movementVersion&&!m.deletedAt)){pending.push(`education-filer-payment:${e.id}`);continue;}
    movements.add(e.movementId);
   }
   if(e.kind==='cash-contribution'){
    if(!e.personalCashNotAlreadyDeductedReviewed){pending.push(`education-prior-payroll-deduction-review:${e.id}`);continue;}
    if(e.movementId===null){pending.push(`education-filer-payment:${e.id}`);continue;}
    const m=source.movements.find(m=>m.id===e.movementId&&!m.deletedAt&&m.version===e.movementVersion);
    if(!m||!validDate(m.date)||!['transfer','goal_contribution'].includes(m.kind)||(doc.movementId!==null&&doc.movementId!==m.id)||amount!==money(m.amountCents)){pending.push(`education-current-asset-transfer:${e.id}`);continue;}
    if(!m.date.startsWith('2026-')){pending.push(`education-contribution-deadline-review:${e.id}`);continue;}
    const relations=b.relations.filter(r=>r.filerId===e.filerId);
    const r=relations[0];
    if(relations.length!==1||!r.verified||!Number.isInteger(r.degree)||!(r.kind==='child'&&r.degree===1||r.kind==='consanguinity'&&r.degree>=1&&r.degree<=PR_2026_EDUCATION_RULES.maxConsanguinityDegree||r.kind==='affinity'&&r.degree>=1&&r.degree<=PR_2026_EDUCATION_RULES.maxAffinityDegree)){pending.push(`education-relationship:${e.id}`);continue;}
   }
  }else{pending.push(`education-owner:${e.id}`);continue;}
  if(['opening-balance','earnings','government-initial','rollover'].includes(e.kind)){
   if(eligible!==0n)pending.push(`education-noncontribution-certified-amount:${e.id}`);else excluded.push(e.id);
   continue;
  }
  if(e.kind!=='cash-contribution'){pending.push(`education-movement-treatment:${e.id}`);continue;}
  if(2026-Number(b.birthDate.slice(0,4))>=PR_2026_EDUCATION_RULES.ineligibleAgeInYear){excluded.push(e.id);continue;}
  accepted.push({event:e,beneficiaryId:b.id,eligible});
 }
 if(pending.length)return base;
 const byBeneficiary=new Map<string,{eligible:bigint;allocated:bigint;own:bigint}>(),byFiler=new Map<string,bigint>();
 const allocations:typeof base.allocations=[];
 const claimedMovements=new Set<string>(),claimedDocuments=new Set<string>();
 for(const item of accepted.sort((a,b)=>a.event.registrationOrder-b.event.registrationOrder)){
  const t=byBeneficiary.get(item.beneficiaryId)??{eligible:0n,allocated:0n,own:0n};
  const remaining=BigInt(PR_2026_EDUCATION_RULES.annualLimitPerBeneficiaryCents)-t.allocated;
  const used=item.eligible<remaining?item.eligible:remaining;
  t.eligible+=item.eligible;t.allocated+=used;
  if(item.event.owner==='filer'){if(used>0n){claimedMovements.add(item.event.movementId!);claimedDocuments.add(item.event.documentId);}t.own+=used;byFiler.set(item.event.filerId!, (byFiler.get(item.event.filerId!)??0n)+used);}
  byBeneficiary.set(item.beneficiaryId,t);
  allocations.push({eventId:item.event.id,beneficiaryId:item.beneficiaryId,owner:item.event.owner,filerId:item.event.filerId,deductibleCents:safe(used)});
 }
 return {...base,deductionCents:safe([...byFiler.values()].reduce((a,b)=>a+b,0n)),byFiler:[...byFiler].map(([filerId,cents])=>({filerId,cents:safe(cents)})),byBeneficiary:[...byBeneficiary].map(([beneficiaryId,t])=>({beneficiaryId,eligibleCashCents:safe(t.eligible),allocatedTotalCents:safe(t.allocated),filerDeductionCents:safe(t.own),remainingLimitCents:safe(BigInt(PR_2026_EDUCATION_RULES.annualLimitPerBeneficiaryCents)-t.allocated)})),allocations,excludedEventIds:excluded,usedMovementIds:[...claimedMovements],usedDocumentIds:[...claimedDocuments]};
}
