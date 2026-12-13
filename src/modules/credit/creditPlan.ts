import type { Debt, DebtSnapshot } from '../debts/types';
import { validDate } from '../money/domain';
import { parseAmount } from '../../core/money';

export type Goal = 'build' | 'late' | 'balances' | 'errors' | 'collections' | 'review';
export type Grace = 'yes' | 'no' | 'unknown';
export type Detail = {limit:number|null; total:number|null; grace:Grace};
export type ChoiceMap = Record<string, {value?:string|boolean}>;
export const keyFor = (d:Debt) => 'credit.statement.' + d.id;
export const goals:Record<Goal,string> = {
  build:'Crear crédito', review:'Reparar crédito', late:'Me atrasé',
  balances:'Debo demasiado', errors:'Veo un error', collections:'Estoy en cobro'
};
export const goalOf = (v:unknown):Goal|null =>
  typeof v==='string' && Object.prototype.hasOwnProperty.call(goals,v) ? v as Goal : null;

const known = (n:unknown):n is number => typeof n==='number' && Number.isSafeInteger(n) && n>=0;
const day = (s:string) => Date.parse(s+'T00:00:00Z')/86400000;
export function dateLabel(s:string|null){
  if(!s || !validDate(s)) return 'Por confirmar';
  const [y,m,d]=s.split('-');
  return Number(d)+' '+['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][Number(m)-1]+' '+y;
}
export function amount(text:string){
  const value=text.trim().replace(',','.');
  if(!value) return null;
  if(!/^\d{1,12}(\.\d{1,2})?$/.test(value)) throw Error('Escribe un importe positivo o cero con hasta dos decimales.');
  return parseAmount(value);
}
export function dates(d:Debt,today:string){
  const due=d.dueDate && validDate(d.dueDate) ? d.dueDate : null;
  const cut=d.closingDate && validDate(d.closingDate) ? d.closingDate : null;
  const days=due ? day(due)-day(today) : null;
  const valid=!!(cut&&due&&cut<due&&cut<=today);
  return {due,cut,days,valid};
}
// Only explicitly confirmed figures from this exact statement. Never infer the billed
// balance from the live debt. Later purchases can belong to a different statement.
export function serialize(d:Debt,today:string,x:Detail){
  if(x.limit!==null && (!known(x.limit)||x.limit===0)) throw Error('El límite debe ser mayor que cero. Déjalo en blanco si lo desconoces.');
  if(x.total!==null){
    if(!dates(d,today).valid) throw Error('Primero registra el corte y el vencimiento del mismo estado.');
    if(!known(x.total)|| (d.minimumCents!==null && x.total<d.minimumCents)) throw Error('El balance al corte no puede ser menor que el mínimo original. Verifica el estado.');
  }
  return JSON.stringify([1,x.limit,x.total,d.closingDate,d.dueDate,x.grace]);
}
export function details(d:Debt,today:string,value:unknown):Detail {
  const blank:Detail={limit:null,total:null,grace:'unknown'};
  if(typeof value!=='string')return blank;
  try {
    const v=JSON.parse(value);
    if(!Array.isArray(v)||v[0]!==1)return blank;
    const [,limit,total,cut,due,grace]=v;
    if(known(limit)&&limit>0)blank.limit=limit;
    if(cut!==d.closingDate||due!==d.dueDate||!dates(d,today).valid)return blank;
    if(known(total)&&total>=(d.minimumCents??0))blank.total=total;
    if(grace==='yes'||grace==='no')blank.grace=grace;
  } catch { return blank; }
  return blank;
}
export function analyze(d:Debt, data:Pick<DebtSnapshot,'bills'|'payments'>,today:string,value?:unknown){
  const {cut,due,days,valid}=dates(d,today);
  const {limit,total,grace}=details(d,today,value);
  const min=known(d.minimumCents)?d.minimumCents:null;
  const linked=due?data.bills.filter(b=>b.debtId===d.id&&!b.voidedAt&&b.dueDate===due&&known(b.paidCents)&&b.amountCents>=(min??0)):[];
  // A linked bill and a debt payment can represent the very same payment.
  const assigned=due&&known(d.cyclePaidCents)?d.cyclePaidCents:0;
  const paid=Math.max(assigned,...linked.map(b=>b.paidCents));
  const inconsistent=linked.length>1 || (assigned>0 && linked.some(b=>b.paidCents>0&&b.paidCents!==assigned))
    || (!!due && data.payments.some(p=>p.debtId===d.id&&!p.reversedAt&&p.cycleDueDate===due&&(p.date>today || (valid&&p.date<cut!))));
  const pending=total===null||inconsistent?null:Math.max(0,total-paid);
  const minimum=min===null||inconsistent?null:Math.max(0,min-paid);
  const check=inconsistent || (minimum??0)>d.balanceCents || (pending??0)>d.balanceCents;
  const unresolved=check || (minimum===null ? pending!==0 : minimum>0);
  const usage=limit===null?null:d.balanceCents/limit*100;
  const label=days===null?'Falta el vencimiento':check?'Revisa los pagos':
    !unresolved?(pending===0?'Estado cubierto':days<0?'Actualiza el ciclo':'Mínimo cubierto'):
    days<0?'Fecha pasada · verifica':days===0?'Vence hoy':days===1?'Vence mañana':'Vence en '+days+' días';
  return {d,cut,due,valid,days,total,paid,grace,limit,usage,check,label,
    minimum:check?null:minimum,pending:check?null:pending,urgent:unresolved&&days!==null&&days<=7};
}
export type Analysis=ReturnType<typeof analyze>;
export function analyzeCards(data:DebtSnapshot,today:string,prefs:ChoiceMap){
  return data.debts.filter(d=>!d.archived&&d.kind==='credit_card').map(d=>analyze(d,data,today,prefs[keyFor(d)]?.value))
    .sort((a,b)=>Number(b.urgent)-Number(a.urgent)||(a.due??'9999').localeCompare(b.due??'9999')||a.d.id.localeCompare(b.d.id));
}
export function simulate(c:Analysis,payment:number){
  return {minimum:c.minimum===null?null:Math.max(0,c.minimum-payment),
    statement:c.pending===null?null:Math.max(0,c.pending-payment)};
}
