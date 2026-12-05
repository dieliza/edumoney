import {reconcileIraHomeDeferrals2026} from './pr-2026-ira-home-deferrals';
import {reconcileOrdinaryIraWithdrawals2026} from './pr-2026-ira-ordinary-withdrawals';
import {reconcileQualifiedIraWithdrawals2026} from './pr-2026-ira-qualified-withdrawals';
import {reconcileIraRollovers2026} from './pr-2026-ira-rollovers';
import type {TaxSnapshot} from '../tax/types';
import type {ReviewedCase2026} from './pr-2026-reviewed-case';
import {reconcileAnnualIraCertificates2026} from './pr-2026-ira-certificates';
import {UserInputError} from '../../core/errors';

/** Explicit read-only import into tax review facts. Never creates a transfer or
 * uses an opening balance. Annual certificates replace that account's cash rows. */
export function importIraFacts2026(value:ReviewedCase2026,source:TaxSnapshot):ReviewedCase2026{
 if(source.year!==2026||!source.ira||source.ira.problems.length)throw new UserInputError('Revisa las transferencias IRA antes de importar las aportaciones.');
 const owners=value.married?.filers??(value.working.deductions.exemptions.status==='joint'?['a','b']:['a']);
 const home=reconcileIraHomeDeferrals2026(source,value.iraHomeDeferrals??[],owners);
 if(home.pending.length)throw new UserInputError('Revisa el diferimiento IRA para primera residencia y los documentos vigentes.');
 const ordinary=reconcileOrdinaryIraWithdrawals2026(home.source,value.ordinaryIraWithdrawals??[],owners);
 if(ordinary.pending.length)throw new UserInputError('Revisa la distribución IRA ordinaria y su conciliación de ingreso.');
 const qualified=reconcileQualifiedIraWithdrawals2026(ordinary.source,value.qualifiedIraWithdrawals??[],owners);
 if(qualified.pending.length)throw new UserInputError('Revisa los documentos y requisitos de la distribución IRA cualificada.');
 const rollovers=reconcileIraRollovers2026(qualified.source,value.iraRollovers??[],owners);
 if(rollovers.pending.length&&(value.iraRollovers?.length||source.ira.contributions.some(c=>c.rolloverOriginAccountId)))throw new UserInputError('Revisa el rollover y sus transferencias antes de conciliar aportaciones.');
 const taxSource=rollovers.pending.length?source:rollovers.source;
 const certified=reconcileAnnualIraCertificates2026(taxSource,value.annualIraCertificates??[],rollovers.destinationAccountIds);
 if(certified.pending.length)throw new UserInputError('Revisa los datos y el documento vigente de la certificación IRA.');
 const previous=value.working.deductions.ira.contributions;
 const contributions=taxSource.ira!.contributions.filter(r=>!r.reversed&&!certified.replacedAccountIds.includes(r.accountId)).map(r=>{
  const account=source.ira!.accounts.find(a=>a.id===r.accountId)!;
  const old=previous.find(c=>c.id===r.id);
  return {id:r.id,taxpayerId:old?.taxpayerId??'',year:2026,cents:r.amountCents,verified:true,kind:'contribution' as const,accountType:account.type as typeof previous[number]['accountType']};
 });
 return {...value,working:{...value.working,deductions:{...value.working.deductions,ira:{...value.working.deductions.ira,contributions:[...contributions,...certified.contributions]}}}};
}
