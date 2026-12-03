import type {TaxSnapshot} from '../tax/types';
import type {ReviewedCase2026} from './pr-2026-reviewed-case';
import {reconcileAnnualIraCertificates2026} from './pr-2026-ira-certificates';
import {UserInputError} from '../../core/errors';

/** Explicit read-only import into tax review facts. Never creates a transfer or
 * uses an opening balance. Annual certificates replace that account's cash rows. */
export function importIraFacts2026(value:ReviewedCase2026,source:TaxSnapshot):ReviewedCase2026{
 if(source.year!==2026||!source.ira||source.ira.problems.length)throw new UserInputError('Revisa las transferencias IRA antes de importar las aportaciones.');
 const certified=reconcileAnnualIraCertificates2026(source,value.annualIraCertificates??[]);
 if(certified.pending.length)throw new UserInputError('Revisa los datos y el documento vigente de la certificación IRA.');
 const previous=value.working.deductions.ira.contributions;
 const contributions=source.ira.contributions.filter(r=>!r.reversed&&!certified.replacedAccountIds.includes(r.accountId)).map(r=>{
  const account=source.ira!.accounts.find(a=>a.id===r.accountId)!;
  const old=previous.find(c=>c.id===r.id);
  return {id:r.id,taxpayerId:old?.taxpayerId??'',year:2026,cents:r.amountCents,verified:true,kind:'contribution' as const,accountType:account.type as typeof previous[number]['accountType']};
 });
 return {...value,working:{...value.working,deductions:{...value.working.deductions,ira:{...value.working.deductions.ira,contributions:[...contributions,...certified.contributions]}}}};
}
