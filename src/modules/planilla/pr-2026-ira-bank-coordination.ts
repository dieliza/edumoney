import {prepareIraBankExclusion2026,type IraBankInterestRow2026} from './pr-2026-ira-bank-exclusion';
import {safe} from './pr-2026-exact';

/** Namespaces preserve independent row identities while sharing each owner's one
 * statutory annual exclusion. Allocation is returned per branch, never twice. */
export function coordinateIraBankExclusion2026(
 ordinary:readonly IraBankInterestRow2026[],conversions:readonly IraBankInterestRow2026[],
){
 const pending:string[]=[];
 const tag=(rows:readonly IraBankInterestRow2026[],prefix:string)=>{
  const ids=new Set<string>();
  return rows.map(r=>{if(!r.id.trim()||ids.has(r.id))pending.push('IRA-bank-coordination-duplicate-row');ids.add(r.id);return {...r,id:prefix+r.id};});
 };
 const all=prepareIraBankExclusion2026([...tag(ordinary,'ordinary:'),...tag(conversions,'conversion:')]);
 pending.push(...all.pending);
 const result=(rows:readonly IraBankInterestRow2026[],prefix:string)=>{
  const allocations=new Map<string,bigint>();let total=0n;
  if(!pending.length)for(const r of rows){const value=all.allocations.get(prefix+r.id);if(value!==undefined){allocations.set(r.id,value);total+=value;}}
  return {ruleVersion:all.ruleVersion,pending:[...new Set(pending)],allocations,totalCents:pending.length?null:safe(total)};
 };
 return {pending:[...new Set(pending)],ordinary:result(ordinary,'ordinary:'),conversions:result(conversions,'conversion:'),totalCents:pending.length?null:all.totalCents,financialWrites:false as const};
}
