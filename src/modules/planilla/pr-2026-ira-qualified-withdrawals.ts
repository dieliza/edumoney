import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_QUALIFIED_IRA_WITHDRAWAL_RULES={id:'PR-2026-IRA-qualified-withdrawal.1',year:2026,code:PR_2026_CANDIDATE.code,section:'1081.03(d)(1),(2)(A)(i),(ii),(B)',ageAtDistribution:60} as const;
export type QualifiedIraWithdrawal2026={
 mode?:'own-age60'|'individual-beneficiary-after-death';deathDate?:string;individualBeneficiaryAndDeathReviewed?:boolean;noConversionOrSpecialPurposeReviewed?:boolean;
 id:string;taxpayerId:string;withdrawalId:string;withdrawalVersion:number;birthDate:string;
 documentId:string;documentVersion:number;certificateLineId:string;
 certifiedGross:ConfirmedMoney;certifiedWithheld:ConfirmedMoney;
 ownQualifiedPrNondeductibleAccountReviewed:boolean;
 notExcessContributionReturnOrRelatedEarningsReviewed:boolean;
 noConversionInheritanceOrSpecialPurposeReviewed:boolean;
 institutionGrossDatesAndBirthReviewed:boolean;
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** Qualified own-account age60+ or documented individual-beneficiary PR nondeductible cash distributions, without
 * withholding or special events. Code1081.03, not federal Roth eligibility.
 * It removes an exempt withdrawal from the tax view only; no financial write.
 */
export function reconcileQualifiedIraWithdrawals2026(source:TaxSnapshot,rows:QualifiedIraWithdrawal2026[],taxpayerIds:readonly string[]=['a']){
 const pending:string[]=[],ids=new Set<string>(),used=new Set<string>(),lines=new Set<string>(),documents=new Set<string>(),births=new Map<string,string>();let amount=0n;
 if(source.year!==2026||rows.length&&!source.ira)pending.push('IRA-qualified-withdrawal-source');
 for(const r of rows){
  const mode=r.mode??'own-age60',beneficiary=mode==='individual-beneficiary-after-death';
  if(!['own-age60','individual-beneficiary-after-death'].includes(mode)){pending.push('IRA-qualified-withdrawal-mode');continue;}
  if(!r.id.trim()||ids.has(r.id)||used.has(r.withdrawalId)||!taxpayerIds.includes(r.taxpayerId)||(!beneficiary&&!r.ownQualifiedPrNondeductibleAccountReviewed)||(beneficiary&&r.individualBeneficiaryAndDeathReviewed!==true)||!r.notExcessContributionReturnOrRelatedEarningsReviewed||(!beneficiary&&!r.noConversionInheritanceOrSpecialPurposeReviewed)||(beneficiary&&r.noConversionOrSpecialPurposeReviewed!==true)||!r.institutionGrossDatesAndBirthReviewed||!r.certifiedGross.verified||!r.certifiedWithheld.verified){pending.push('IRA-qualified-withdrawal-identity-and-scope');continue;}
  ids.add(r.id);
  const matches=source.ira?.withdrawals.filter(w=>w.id===r.withdrawalId)??[],w=matches[0];
  if(matches.length!==1||w.version!==r.withdrawalVersion){pending.push('IRA-qualified-withdrawal-current-transfer');continue;}
  const accounts=source.ira!.accounts.filter(a=>a.id===w.accountId),account=accounts[0];
  if(accounts.length!==1||account.type!=='pr_nondeductible'||!validDate(account.opened)||account.opened>w.date){pending.push('IRA-qualified-withdrawal-account');continue;}
  if(!validDate(w.date)||!w.date.startsWith('2026-')){pending.push('IRA-qualified-withdrawal-dates');continue;}
  if(beneficiary){const death=r.deathDate??'';if(!validDate(death)||death>w.date){pending.push('IRA-qualified-withdrawal-death-date');continue;}}
  else{if(!validDate(r.birthDate)||r.birthDate>w.date||(births.has(r.taxpayerId)&&births.get(r.taxpayerId)!==r.birthDate)){pending.push('IRA-qualified-withdrawal-dates');continue;}
   births.set(r.taxpayerId,r.birthDate);
   const age=Number(w.date.slice(0,4))-Number(r.birthDate.slice(0,4))-(w.date.slice(5)<r.birthDate.slice(5)?1:0);
   if(age<PR_2026_QUALIFIED_IRA_WITHDRAWAL_RULES.ageAtDistribution){pending.push('IRA-qualified-withdrawal-age-at-payment');continue;}
  }
  const gross=money(r.certifiedGross.cents),withheld=money(r.certifiedWithheld.cents);
  if(withheld!==0n||gross===0n||gross!==money(w.amountCents)){pending.push('IRA-qualified-withdrawal-gross-withholding');continue;}
  const proof=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),line=JSON.stringify([r.documentId,r.certificateLineId.trim()]);
  if(proof.length!==1||proof[0].version!==r.documentVersion||source.documents.some(d=>d.supersedesId===r.documentId&&!d.deletedAt)||!r.certificateLineId.trim()||lines.has(line)){pending.push('IRA-qualified-withdrawal-current-evidence');continue;}
  used.add(w.id);lines.add(line);documents.add(r.documentId);amount+=gross;
 }
 const ok=!pending.length;
 return {ruleVersion:PR_2026_QUALIFIED_IRA_WITHDRAWAL_RULES.id,pending:[...new Set(pending)],source:ok&&source.ira?{...source,ira:{...source.ira,withdrawals:source.ira.withdrawals.filter(w=>!used.has(w.id))}}:source,
  exemptWithdrawalCents:ok?safe(amount):null,usedDocumentIds:ok?[...documents]:[]};
}
