import {leaves,monthBounds} from './domain';
import {validDate} from '../money/domain';
import type {BudgetPlan} from './types';
import type {Category,LedgerMovement} from '../money/types';
export interface DailyFacts{today:string;categories:Category[];movements:LedgerMovement[];fixedCategoryIds:string[];reservedCategoryIds:string[];reservedFundIds:string[];fixedMovementIds:string[]}
export interface DailyResult{mode:'automatic'|'manual';days:number;monthlyCents:number|null;limitCents:number|null;spentCents:number|null;remainingCents:number|null;categoryIds:string[];comparable:boolean;excluded:{id:string;name:string;reason:string}[];options:{id:string;name:string;selected:boolean}[];reason:string|null}
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const fixedName=(s:string)=>/\b(renta|alquiler|hipoteca|seguros?|internet|telefon\w*|matricula|prestamos?|tarjeta|deudas?|pension|suscripcion|electricidad|utilities)\b/.test(normalize(s));
const variableName=(s:string)=>/\b(alimentos?|comida|supermercado|transporte|gasolina|combustible|restaurantes?|recreacion|entretenimiento|diarios?|cotidianos?)\b/.test(normalize(s));
const integer=(n:number)=>Number.isSafeInteger(n)&&n>=0;
/** Monthly limits, not money: no future income, transfer, reserve or accounting write is created. */
export function dailySpending(plan:BudgetPlan,f:DailyFacts):DailyResult{
 const days=Number(monthBounds(plan.month).end.slice(8)),mode=plan.dailySpending?.mode??'automatic';const excluded:DailyResult['excluded']=[];const blocked=new Set([...f.fixedCategoryIds,...f.reservedCategoryIds,...plan.annual.flatMap(a=>a.categoryId?[a.categoryId]:[])]);
 const categories=new Map(f.categories.filter(c=>c.kind==='expense').map(c=>[c.id,c]));for(const c of categories.values())if(fixedName(c.name))blocked.add(c.id);
 const rows=leaves(plan.rows),allowedRows=rows.filter(r=>['needs','entertainment','custom'].includes(r.kind));for(const r of rows)if(!allowedRows.includes(r)||r.fundIds.some(id=>f.reservedFundIds.includes(id)))for(const id of r.ledgerIds)blocked.add(id);
 const selectedRows=allowedRows.filter(r=>{let reason:string|null=null;const mapped=r.ledgerIds.map(id=>categories.get(id));if(r.fundIds.some(id=>f.reservedFundIds.includes(id)))reason='Importes reservados';else if(mapped.some(c=>!c))reason='Categorías de gasto sin identificar';else if(!r.ledgerIds.length&&r.kind!=='entertainment'&&!variableName(r.name))reason='Sin desglose cotidiano identificable';else if(fixedName(r.name)||r.ledgerIds.some(id=>blocked.has(id)))reason='Pagos fijos, reservas o categorías mezcladas';else if(r.kind!=='entertainment'&&mapped.length>0&&!mapped.every(c=>variableName(c!.name)))reason='Gasto cotidiano sin confirmar';if(reason){excluded.push({id:r.id,name:r.name,reason});return false;}return true;});
 for(const r of rows.filter(r=>!allowedRows.includes(r)))excluded.push({id:r.id,name:r.name,reason:'Ahorro, deudas, inversión o imprevistos reservados'});
 const autoCategories=[...new Set(selectedRows.flatMap(r=>r.ledgerIds))].sort();const defaultManual=[...new Set([...autoCategories,...[...categories.values()].filter(c=>!c.archived&&!blocked.has(c.id)&&variableName(c.name)).map(c=>c.id)])].sort();
 const selected=mode==='manual'?(plan.dailySpending?.categoryIds??defaultManual):autoCategories;const validIds=selected.filter(id=>categories.has(id)&&!categories.get(id)!.archived&&!blocked.has(id));
 const options=[...categories.values()].filter(c=>!c.archived&&!blocked.has(c.id)).map(c=>({id:c.id,name:c.name,selected:selected.includes(c.id)}));
 let monthly:number|null=null,limit:number|null=null,reason:string|null=null;
 if(plan.scope!=='personal'||plan.transferOnly){reason='Este cálculo corresponde a gastos cotidianos de Personal.';}
 else if(mode==='manual'){limit=plan.dailySpending?.amountCents??null;if(limit===null||!integer(limit)){limit=null;reason='Falta un límite diario válido.';}}
 else if(!selectedRows.length){reason='No hay un importe cotidiano separable con seguridad. Puedes ajustarlo.';}
 else{const total=selectedRows.reduce((s,r)=>s+BigInt(r.amountCents),0n);if(total>BigInt(Number.MAX_SAFE_INTEGER)){reason='El importe supera el rango permitido.';}else{monthly=Number(total);limit=Number(total/BigInt(days));}}
 const comparable=limit!==null&&validDate(f.today)&&f.today.startsWith(plan.month)&&validIds.length>0&&validIds.length===selected.length;
 let spent:number|null=null;if(comparable){const fixedMovements=new Set(f.fixedMovementIds),ids=new Set(validIds);const total=f.movements.filter(m=>!m.deletedAt&&m.useKind!=='business'&&m.kind==='expense'&&m.date===f.today&&m.paymentMethod!=='credit'&&ids.has(m.categoryId??'')&&!fixedMovements.has(m.id)).reduce((s,m)=>s+BigInt(m.amountCents),0n);if(total<=BigInt(Number.MAX_SAFE_INTEGER))spent=Number(total);}
 if(limit!==null&&!comparable)reason='El límite necesita categorías compatibles para compararse con los gastos registrados.';
 return {mode,days,monthlyCents:monthly,limitCents:limit,spentCents:spent,remainingCents:limit!==null&&spent!==null?Math.max(0,limit-spent):null,categoryIds:validIds,comparable:comparable&&spent!==null,excluded,options,reason};
}
