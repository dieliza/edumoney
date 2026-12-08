import {cents} from '../../core/money';
import type {IraStore} from './store';
type ContributionSnapshot=Pick<Awaited<ReturnType<IraStore['snapshot']>>,'accounts'|'contributions'|'funds'>;
/** Restricted asset-to-asset transfers are not new annual cash contributions.
 * Account growth and the original transfer history are preserved independently.
 */
export function iraCashContributionsForYear(data:ContributionSnapshot,year:number,accountIds?:readonly string[]){
 const iras=new Set(data.accounts.map(a=>a.id)),seen=new Set<string>();let total=0n;
 for(const c of data.contributions){
  if(c.taxYear!==year||accountIds&&!accountIds.includes(c.accountId)||seen.has(c.transferId))continue;
  const t=data.funds.transfers.find(t=>t.id===c.transferId&&!t.reversedAt);
  if(!t||t.toId!==c.accountId||t.fromId!==null&&iras.has(t.fromId))continue;
  seen.add(c.transferId);total+=BigInt(t.amountCents);
 }
 return cents(Number(total));
}
