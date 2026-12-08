import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_IRA_BANK_ELECTION_RULE,type IraBankElectionQuarterReview2026} from './pr-2026-ira-bank-election';
import {money,safe} from './pr-2026-exact';

export type IraBankQuarterPayment2026={
 id:string;taxpayerId:string;paymentDate:string;
 certifiedEligibleInterest:ConfirmedMoney;certifiedExclusionAtSource:ConfirmedMoney;
 quarterReview?:IraBankElectionQuarterReview2026;
};
/** All bank-interest branches must supply their payments to this one coordinator.
 * It checks the actual source exclusion, never grants the annual exclusion or
 * invents a withholding/refund. Ordinary, preferential and conversion rows must
 * use distinct namespaced ids when combined by the annual evaluator. */
export function coordinateIraBankQuarterExclusion2026(
 source:TaxSnapshot,rows:readonly IraBankQuarterPayment2026[],owners:readonly string[]=['a'],
){
 const pending:string[]=[],ids=new Set<string>();
 const groups=new Map<string,{taxpayerId:string;quarterId:string;selectedPayingBankRef:string|null;within:bigint;outside:bigint|null}>();
 const maximum=BigInt(PR_2026_IRA_BANK_ELECTION_RULE.quarterSourceExclusionCents);
 if(source.year!==2026)pending.push('IRA-bank-quarter-current-year');
 for(const row of rows){
  const d=row.paymentDate,validDate=/^2026-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
  if(!row.id.trim()||ids.has(row.id)||!owners.includes(row.taxpayerId)||!validDate){pending.push('IRA-bank-quarter-payment-identity');continue;}
  ids.add(row.id);
  if(!row.certifiedEligibleInterest.verified||!row.certifiedExclusionAtSource.verified){pending.push('IRA-bank-quarter-certified-source');continue;}
  try{
   const interest=money(row.certifiedEligibleInterest.cents),exclusion=money(row.certifiedExclusionAtSource.cents);
   if(exclusion>interest){pending.push('IRA-bank-quarter-source-exceeds-interest');continue;}
   const quarterId=d.slice(0,4)+'-Q'+String(Math.floor((Number(d.slice(5,7))-1)/3)+1),key=JSON.stringify([row.taxpayerId,quarterId]);
   const group=groups.get(key)??{taxpayerId:row.taxpayerId,quarterId,selectedPayingBankRef:null,within:0n,outside:null};
   groups.set(key,group);group.within+=exclusion;
   if(exclusion===0n)continue;
   const q=row.quarterReview,docs=q?source.documents.filter(d=>d.id===q.documentId&&!d.deletedAt):[],doc=docs[0];
   if(!q||!q.selectedInstitutionAndCompleteQuarterReviewed||!q.selectedPayingBankRef.trim()||!q.certifiedQuarterExclusionElsewhere.verified||docs.length!==1||doc.version!==q.documentVersion||!['received','corrected'].includes(doc.status)||source.documents.some(d=>d.supersedesId===q.documentId&&!d.deletedAt)){pending.push('IRA-bank-quarter-current-proof');continue;}
   const outside=money(q.certifiedQuarterExclusionElsewhere.cents),bank=q.selectedPayingBankRef.trim();
   if(group.outside!==null&&group.outside!==outside||group.selectedPayingBankRef!==null&&group.selectedPayingBankRef!==bank){pending.push('IRA-bank-quarter-inconsistent-selected-bank');continue;}
   group.outside=outside;group.selectedPayingBankRef=bank;
  }catch{pending.push('IRA-bank-quarter-invalid-amount');}
 }
 for(const group of groups.values())if(group.within>maximum||(group.outside??0n)+group.within>maximum)pending.push('IRA-bank-quarter-limit');
 const ok=!pending.length;
 return {ruleVersion:'PR-2026-IRA-bank-quarter-coordination.1',pending:[...new Set(pending)],groups:ok?[...groups.values()].map(g=>({taxpayerId:g.taxpayerId,quarterId:g.quarterId,selectedPayingBankRef:g.selectedPayingBankRef,sourceExclusionCents:safe(g.within),externalSourceExclusionCents:g.outside===null?null:safe(g.outside),remainingQuarterCents:g.outside===null?null:safe(maximum-g.within-g.outside)})):[],financialWrites:false as const};
}
