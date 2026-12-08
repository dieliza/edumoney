import {cents} from '../../core/money';
import type {TaxSnapshot} from '../tax/types';
import {money,safe} from './pr-2026-exact';
/** PR1034.01(a),(b): net ordinary current-year short/long capital categories.
 * Original sale rows remain in the tax workpaper at zero taxable gross; one
 * annual aggregate carries the taxable net. Nothing is written to MoneyStore.
 */
export function netCurrentCapital2026(source:TaxSnapshot,ids:readonly string[]){
 const pending:string[]=[],selected=new Set(ids),views=(source.reviewedCapitalIncomeViews??[]).filter(v=>selected.has(v.movementId));let short=0n,long=0n;
 if(source.year!==2026||!selected.size||selected.size!==ids.length||views.length!==ids.length)pending.push('capital-net-source');
 for(const id of ids){const found=views.filter(v=>v.movementId===id),v=found[0],m=source.movements.find(m=>m.id===id&&!m.deletedAt);if(found.length!==1||!m||m.version!==v.movementVersion||!Number.isSafeInteger(v.realizedGainCents)||typeof v.realizedLongTerm!=='boolean'){pending.push('capital-net-source');continue;}if(v.realizedLongTerm)long+=BigInt(v.realizedGainCents!);else short+=BigInt(v.realizedGainCents!);}
 const net=short+long,longNet=long>0n?(short<0n?long+short:long):0n;

 const id='tax-only:pr-capital-net:2026';if(source.movements.some(m=>m.id===id)||source.entries.some(e=>e.id===id))pending.push('capital-net-duplicate-aggregate');
 const first=views[0],anchor=source.movements.find(m=>m.id===first?.movementId);
 const reviewedDocuments=new Map(views.map(v=>[v.documentId,v.documentVersion]));
 const brokerIds=new Set(source.statements.filter(s=>source.links.some(l=>l.statementId===s.id&&selected.has(l.movementId))).map(s=>s.id));
 // Never zero a statement containing another income that was not reviewed here.
 if(source.statements.some(s=>brokerIds.has(s.id)&&(!s.documentId||reviewedDocuments.get(s.documentId)!==s.documentVersion))||source.links.some(l=>brokerIds.has(l.statementId)&&!selected.has(l.movementId)))pending.push('capital-net-unreviewed-statement-line');
 if(pending.length||!first||!anchor)return {pending:[...new Set(pending)],source,aggregateId:null,netGainCents:null,longTermGainCents:null,shortNetCents:safe(short),longNetCents:safe(long)};
 const gain=safe(net>0n?net:0n),preferred=safe(longNet>0n?longNet:0n);
 money(gain);money(preferred);
 const aggregate={...anchor,id,amountCents:cents(0),grossCents:cents(gain),withholdingCents:cents(0),version:1,idempotencyKey:id,date:'2026-12-31',description:'Compensación anual de valores · vista contributiva',scheduleId:null,occurrenceDate:null,incomeType:'manual' as const};
 return {pending,aggregateId:id,netGainCents:gain,longTermGainCents:preferred,shortNetCents:safe(short),longNetCents:safe(long),source:{...source,...net<0n?{reviewedCurrentCapitalLoss:{aggregateMovementId:id,excessCents:safe(-net)}}:{},movements:[...source.movements.map(m=>selected.has(m.id)?{...m,grossCents:cents(0)}:m),aggregate],entries:[...source.entries,{id,year:2026,movementId:id,documentId:first.documentId,classification:'other_income' as const,useKind:'personal' as const,businessBps:null,status:'received' as const,notes:'Compensación anual de capital: no registra efectivo nuevo.',sourceVersion:1,version:1}],statements:source.statements.map(s=>brokerIds.has(s.id)?{...s,grossCents:0}:s),reviewedCapitalIncomeViews:[...(source.reviewedCapitalIncomeViews??[]).map(v=>selected.has(v.movementId)?{...v,gainCents:0,longTermGainCents:0}:v),{movementId:id,movementVersion:1,documentId:first.documentId,documentVersion:first.documentVersion,gainCents:gain,longTermGainCents:preferred}]}};
}
