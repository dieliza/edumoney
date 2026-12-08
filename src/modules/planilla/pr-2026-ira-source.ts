import {iraSelect} from '../ira/store';
import type {IraAccount,IraEvent} from '../ira/types';
import type {IraTaxInputs} from '../ira/store';
import type {FundTransfer} from '../funds/types';
import type {SqlDb} from '../money/store';
export type IraTaxYearSource={
 accounts:{id:string;type:string;institution:string;opened:string;version:number;archived:boolean}[];
 contributions:{id:string;accountId:string;taxYear:number;amountCents:number;date:string;version:number;reversed:boolean;rolloverOriginAccountId?:string}[];
 withdrawalAdjustments?:{id:string;accountId:string;amountCents:number;date:string;reversed:boolean}[];
 withdrawals:{id:string;accountId:string;amountCents:number;date:string;version:number}[];
 taxInputs:{year:number;jurisdiction:string;age:number;earnedCents:number;eligibility:number}[];
 problems:string[];
};
/** Read-only projection. No opening balance, earnings, budget allocation or bank
 * operation is converted into an IRA contribution or taxable withdrawal.
 */
export function projectIraTaxYear(snapshot:{events?:Pick<IraEvent,'id'|'accountId'|'kind'|'amountCents'|'date'|'reversesId'>[];accounts:Pick<IraAccount,'id'|'type'|'institution'|'opened'|'version'|'archived'>[];contributions:{transferId:string;accountId:string;taxYear:number}[];taxInputs:Pick<IraTaxInputs,'year'|'jurisdiction'|'age'|'earnedCents'|'eligibility'>[];funds:{transfers:Pick<FundTransfer,'id'|'scope'|'fromId'|'toId'|'amountCents'|'date'|'version'|'reversedAt'>[]}},year:number):IraTaxYearSource{
 const problems:string[]=[],seen=new Set<string>(),accounts=snapshot.accounts.map(a=>({id:a.id,type:a.type,institution:a.institution,opened:a.opened,version:a.version,archived:!!a.archived})),accountIds=new Set(accounts.map(a=>a.id));
 const contributions:IraTaxYearSource['contributions']=[];
 for(const row of snapshot.contributions.filter(c=>c.taxYear===year)){
  const transfers=snapshot.funds.transfers.filter(t=>t.id===row.transferId);
  if(seen.has(row.transferId)||transfers.length!==1||!accountIds.has(row.accountId)||transfers[0].scope!=='personal'||transfers[0].toId!==row.accountId||!Number.isSafeInteger(transfers[0].amountCents)||transfers[0].amountCents<0){problems.push('IRA-contribution-source-reconciliation');continue;}seen.add(row.transferId);
  const t=transfers[0];contributions.push({id:t.id,accountId:row.accountId,taxYear:row.taxYear,amountCents:t.amountCents,date:t.date,version:t.version,reversed:!!t.reversedAt,...t.fromId!==null&&accountIds.has(t.fromId)?{rolloverOriginAccountId:t.fromId}:{}});
 }
 const withdrawals=snapshot.funds.transfers.filter(t=>t.scope==='personal'&&!t.reversedAt&&t.fromId!==null&&accountIds.has(t.fromId)&&t.toId===null&&t.date.startsWith(String(year)+'-')).map(t=>({id:t.id,accountId:t.fromId!,amountCents:t.amountCents,date:t.date,version:t.version}));
 const events=snapshot.events??[],withdrawalAdjustments:NonNullable<IraTaxYearSource['withdrawalAdjustments']>=[];
 for(const e of events.filter(e=>e.kind==='correction'&&!e.reversesId&&e.date.startsWith(String(year)+'-')&&e.amountCents<0)){if(!accountIds.has(e.accountId)||!Number.isSafeInteger(e.amountCents)||events.filter(v=>v.id===e.id).length!==1){problems.push('IRA-withholding-adjustment-source');continue;}withdrawalAdjustments.push({id:e.id,accountId:e.accountId,amountCents:e.amountCents,date:e.date,reversed:events.some(v=>v.reversesId===e.id)});}
 return {accounts,contributions,withdrawals,...withdrawalAdjustments.length?{withdrawalAdjustments}:{},taxInputs:snapshot.taxInputs.filter(p=>p.year===year&&p.jurisdiction==='PR').map(p=>({year:p.year,jurisdiction:p.jurisdiction,age:p.age,earnedCents:p.earnedCents,eligibility:p.eligibility})),problems:[...new Set(problems)]};
}

/** Reuses IRA account definitions and reads only the year's transfer references,
 * not all fund histories/balances. Safe inside the existing ledger transaction. */
export async function readIraTaxYear(db:SqlDb,year:number):Promise<IraTaxYearSource>{
 const accounts=await db.getAllAsync<IraAccount>(iraSelect);
 const contributions=await db.getAllAsync<{transferId:string;accountId:string;taxYear:number}>('SELECT transfer_id AS transferId,account_id AS accountId,tax_year AS taxYear FROM ira_contributions WHERE tax_year=? ORDER BY transfer_id',year);
 const transfers=await db.getAllAsync<FundTransfer>("SELECT id,scope,from_id AS fromId,to_id AS toId,amount_cents AS amountCents,date,version,reversed_at AS reversedAt FROM fund_transfers WHERE id IN (SELECT transfer_id FROM ira_contributions WHERE tax_year=?) OR (from_id IN (SELECT id FROM ira_accounts) AND to_id IS NULL AND substr(date,1,4)=?) ORDER BY id",year,String(year));
 const taxInputs=await db.getAllAsync<IraTaxInputs>("SELECT year,jurisdiction,age,earned_cents AS earnedCents,taxable_cents AS taxableCents,eligibility FROM ira_tax_inputs WHERE year=? AND jurisdiction='PR'",year);
 const events=await db.getAllAsync<IraEvent>('SELECT id,account_id AS accountId,kind,amount_cents AS amountCents,date,reverses_id AS reversesId FROM ira_events ORDER BY date,id');
 return projectIraTaxYear({accounts,contributions,events,funds:{transfers},taxInputs},year);
}
