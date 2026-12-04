import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {ReviewedIraContribution} from './pr-2026-deduction-workpaper';
import {candidateStatus,money,safe} from './pr-2026-exact';
export type AnnualIraCertificate2026={id:string;accountId:string;taxpayerId:string;year:number;documentId:string;documentVersion:number;certificateLineId:string;annualActualCashContributions:ConfirmedMoney;institutionTaxYearCashAndReturnsReviewed:boolean;notOpeningBalanceOrEarningsReviewed:boolean;notAlreadyExcludedFromTaxableWagesReviewed:boolean;rolloversExcludedReviewed?:boolean};
/** An annual certificate is a tax fact, never a new financial transfer. It replaces
 * (rather than adds to) recorded contributions for the same account/year. This
 * supports certified contributions made before the user started using EduMoney.
 */
export function reconcileAnnualIraCertificates2026(source:TaxSnapshot,certificates:AnnualIraCertificate2026[],rolloverDestinationIds:readonly string[]=[]){
 const pending:string[]=[],accounts=new Set<string>(),ids=new Set<string>(),lines=new Set<string>(),rows:ReviewedIraContribution[]=[];
 if(source.year!==2026||!source.ira)pending.push('IRA-certificate-current-source');
 for(const c of certificates){
  const account=source.ira?.accounts.find(a=>a.id===c.accountId),proof=source.documents.filter(d=>d.id===c.documentId&&!d.deletedAt),line=JSON.stringify([c.documentId,c.certificateLineId]);
  if(c.year!==2026||!c.id.trim()||ids.has(c.id)||accounts.has(c.accountId)||lines.has(line)||!c.taxpayerId.trim()||!c.certificateLineId.trim()||!account||!['pr_deductible','pr_nondeductible','traditional','roth'].includes(account.type)||!c.annualActualCashContributions.verified||!c.institutionTaxYearCashAndReturnsReviewed||!c.notOpeningBalanceOrEarningsReviewed||!c.notAlreadyExcludedFromTaxableWagesReviewed){pending.push('IRA-certificate-eligibility-and-identity');continue;}
  if(rolloverDestinationIds.includes(c.accountId)&&c.rolloversExcludedReviewed!==true){pending.push('IRA-certificate-rollovers-must-be-excluded');continue;}
  ids.add(c.id);accounts.add(c.accountId);lines.add(line);
  if(proof.length!==1||proof[0].version!==c.documentVersion||source.documents.some(d=>d.supersedesId===c.documentId&&!d.deletedAt)){pending.push('IRA-certificate-current-evidence');continue;}
  const certified=money(c.annualActualCashContributions.cents),recorded=source.ira!.contributions.filter(r=>r.accountId===c.accountId&&!r.reversed&&r.taxYear===2026).reduce((n,r)=>n+money(r.amountCents),0n);
  if(certified<recorded){pending.push('IRA-certificate-recorded-cash-reconciliation');continue;}
  rows.push({id:'certificate:'+c.id,taxpayerId:c.taxpayerId,year:2026,cents:safe(certified),verified:true,kind:'contribution',accountType:account.type as ReviewedIraContribution['accountType']});
 }
 return {...candidateStatus,pending:[...new Set(pending)],contributions:pending.length?[]:rows,replacedAccountIds:[...accounts]};
}
