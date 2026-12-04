import {cents} from '../../core/money';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {ActivityAssignment} from './pr-2026-annex-workpaper';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_ORDINARY_IRA_WITHDRAWAL_RULES={id:'PR-2026-IRA-ordinary-withdrawal.1',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.02(d)(1)(A);1031.02(a)(13)',minimumAgeAtPayment:60} as const;
export type OrdinaryIraWithdrawal2026={id:string;taxpayerId:string;withdrawalId:string;withdrawalVersion:number;birthDate:string;
 documentId:string;documentVersion:number;certificateLineId:string;existingIncomeMovementId:string|null;existingIncomeMovementVersion:number;
 certifiedGross:ConfirmedMoney;certifiedWithheld:ConfirmedMoney;certifiedExemptBasis:ConfirmedMoney;
 ownQualifiedPrDeductibleAccountReviewed:boolean;ordinaryRateWithoutPreferentialElectionReviewed:boolean;
 noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed:boolean;institutionGrossBasisDatesAndBirthReviewed:boolean;
 noSeparateIncomeRecordedReviewed:boolean;
};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Tax-only projection of ordinary, fully taxable cash paid to the owner age60+.
 * It never posts a financial income or a second transfer. A linked existing income
 * is reused; otherwise the reviewer confirms the cash has no separate income row.
 * Nonzero withholding/basis and preferential or early distributions remain pending.
 */
export function reconcileOrdinaryIraWithdrawals2026(source:TaxSnapshot,rows:OrdinaryIraWithdrawal2026[],owners:readonly string[]=['a']){
 const pending:string[]=[],ids=new Set<string>(),withdrawals=new Set<string>(),lines=new Set<string>(),incomes=new Set<string>(),births=new Map<string,string>();
 const additions:TaxSnapshot['movements']=[],entries:TaxSnapshot['entries']=[],assignments:ActivityAssignment[]=[];
 const incomeOwners:{movementId:string;movementVersion:number;documentId:string;documentVersion:number;certificateLineId:string;kind:'ordinary-retirement';ownerId:string;taxableAgi:ConfirmedMoney;taxYearNatureAndNoPreferentialRateReviewed:boolean}[]=[];
 let total=0n;
 if(source.year!==2026||rows.length&&!source.ira)pending.push('IRA-ordinary-withdrawal-source');
 for(const r of rows){
  if(!r.id.trim()||ids.has(r.id)||withdrawals.has(r.withdrawalId)||!owners.includes(r.taxpayerId)||!r.ownQualifiedPrDeductibleAccountReviewed||!r.ordinaryRateWithoutPreferentialElectionReviewed||!r.noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed||!r.institutionGrossBasisDatesAndBirthReviewed||!r.certifiedGross.verified||!r.certifiedWithheld.verified||!r.certifiedExemptBasis.verified){pending.push('IRA-ordinary-withdrawal-scope');continue;}
  ids.add(r.id);
  const matches=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],w=matches[0];
  if(matches.length!==1||w.version!==r.withdrawalVersion){pending.push('IRA-ordinary-withdrawal-current-transfer');continue;}
  const accounts=source.ira!.accounts.filter(a=>a.id===w.accountId),a=accounts[0];
  if(accounts.length!==1||a.type!=='pr_deductible'||!date(a.opened)||a.opened>w.date){pending.push('IRA-ordinary-withdrawal-account');continue;}
  if(!date(w.date)||!w.date.startsWith('2026-')||!date(r.birthDate)||r.birthDate>w.date||(births.has(r.taxpayerId)&&births.get(r.taxpayerId)!==r.birthDate)){pending.push('IRA-ordinary-withdrawal-dates');continue;}
  births.set(r.taxpayerId,r.birthDate);
  const age=Number(w.date.slice(0,4))-Number(r.birthDate.slice(0,4))-(w.date.slice(5)<r.birthDate.slice(5)?1:0);
  if(age<60){pending.push('IRA-ordinary-withdrawal-early-distribution');continue;}
  const gross=money(r.certifiedGross.cents);
  if(gross===0n||gross!==money(w.amountCents)||money(r.certifiedWithheld.cents)!==0n||money(r.certifiedExemptBasis.cents)!==0n){pending.push('IRA-ordinary-withdrawal-gross-basis-withholding');continue;}
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),key=JSON.stringify([r.documentId,r.certificateLineId.trim()]);
  if(docs.length!==1||docs[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt)||!r.certificateLineId.trim()||lines.has(key)){pending.push('IRA-ordinary-withdrawal-current-evidence');continue;}
  let movementId:string,version:number;
  if(r.existingIncomeMovementId){
   const matches=source.movements.filter(m=>m.id===r.existingIncomeMovementId&&!m.deletedAt),m=matches[0];
   const reviews=source.entries.filter(e=>e.movementId===m?.id&&e.year===2026&&e.sourceVersion===m?.version&&['received','corrected'].includes(e.status));
   if(matches.length!==1||m.version!==r.existingIncomeMovementVersion||m.kind!=='income'||m.date!==w.date||m.grossCents!==r.certifiedGross.cents||m.withholdingCents!==0||m.amountCents!==w.amountCents||docs[0].movementId!==m.id||reviews.length!==1||reviews[0].classification!=='other_income'||incomes.has(m.id)){pending.push('IRA-ordinary-withdrawal-existing-income-reconciliation');continue;}
   movementId=m.id;version=m.version;
  }else{
   movementId='tax-only:pr-ira-ordinary:'+w.id;version=w.version;
   if(!r.noSeparateIncomeRecordedReviewed||docs[0].movementId!==null||source.movements.some(m=>m.id===movementId)||source.entries.some(e=>e.id===movementId)){pending.push('IRA-ordinary-withdrawal-separate-income-review');continue;}
   additions.push({id:movementId,kind:'income',amountCents:cents(w.amountCents),grossCents:cents(w.amountCents),withholdingCents:cents(0),date:w.date,version,deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,idempotencyKey:movementId,currency:'USD',description:'Distribución IRA ordinaria · revisión contributiva',categoryId:null,paymentMethod:'bank',taxReview:true,useKind:'personal',createdAt:w.date,updatedAt:w.date});
   entries.push({id:movementId,year:2026,movementId,documentId:r.documentId,classification:'other_income',useKind:'personal',businessBps:null,status:'received',notes:'Vista contributiva; no es un ingreso financiero nuevo.',sourceVersion:version,version:1});
  }
  assignments.push({movementId,movementVersion:version,activity:'ordinary-retirement'});
  incomeOwners.push({movementId,movementVersion:version,documentId:r.documentId,documentVersion:r.documentVersion,certificateLineId:r.certificateLineId,kind:'ordinary-retirement',ownerId:r.taxpayerId,taxableAgi:{cents:r.certifiedGross.cents,verified:true},taxYearNatureAndNoPreferentialRateReviewed:true});
  incomes.add(movementId);withdrawals.add(w.id);lines.add(key);total+=gross;
 }
 const ok=!pending.length;
 return {ruleVersion:PR_2026_ORDINARY_IRA_WITHDRAWAL_RULES.id,pending:[...new Set(pending)],taxableWithdrawalCents:ok?safe(total):null,assignments:ok?assignments:[],incomeOwners:ok?incomeOwners:[],
 source:ok&&rows.length&&source.ira?{...source,movements:[...source.movements,...additions],entries:[...source.entries,...entries],ira:{...source.ira,withdrawals:source.ira.withdrawals.filter(w=>!withdrawals.has(w.id))}}:source};
}
