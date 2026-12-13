import {dailySpending} from '../budget/daily';
import {dailyFacts} from '../budget/dailyFacts';
import {isCashFund} from '../funds/types';
import {leaves} from '../budget/domain';
import {nextBillDate} from '../bills/domain';
import {dayAdd} from './model';
import {fundSummary} from '../funds/domain';
import {minimumRemaining} from '../debts/domain';
import {validDate} from '../money/domain';
import type {Snapshot} from '../money/types';
import type {FundData} from '../funds/types';
import type {BillSnapshot} from '../bills/types';
import type {DebtSnapshot} from '../debts/types';
import type {GoalSnapshot} from '../goals/types';
import type {SavedBudget} from '../budget/types';
import type {Choice,WellbeingInput,Obligation} from './model';
export interface WellbeingSources{money:Snapshot;funds:FundData;bills:BillSnapshot;debts:DebtSnapshot;goals:GoalSnapshot;budgets:SavedBudget[];choices:Record<string,Choice>}
/** Available already removes goal contributions, paid expenses/debts and transfers to ALL reserves.
 * Cash was also removed by its transfer: add only the dedicated cash wallet back, never savings or IRA. */
export function adaptWellbeing(s:WellbeingSources,today:string,push:WellbeingInput['push']='unknown'):WellbeingInput{
 const summary=fundSummary(s.funds,'personal',today);const choices=s.choices;
 const movements=s.funds.movements.filter(m=>!m.deletedAt&&m.useKind!=='business'&&m.date<=today);
 const dates=s.money.schedules.filter(i=>s.money.movements.some(m=>!m.deletedAt&&m.kind==='income'&&m.scheduleId===i.id)&&i.active&&validDate(i.nextDate)&&i.nextDate>today&&i.amountCents>0&&['weekly','monthly'].includes(i.cadence)&&validDate(i.anchorDate)&&Number.isInteger(i.intervalCount)&&i.intervalCount>0).map(i=>i.nextDate).sort();
 const explicitDate=choices.incomeDate?.value;if(typeof explicitDate==='string'&&validDate(explicitDate)&&explicitDate>today){dates.push(explicitDate);dates.sort();}
 const week=dayAdd(today,7);const horizon=dates[0]&&dates[0]>week?dates[0]:week;let incompleteSeries=false;
 const obligations:Obligation[]=[];const pendingDebts:WellbeingInput['pendingDebts']=[];
 const annual=s.budgets.flatMap(b=>b.plan.annual).filter(a=>!a.completed&&a.billId&&a.fundId);
 const usedReserve=new Map<string,number>();
 for(const b of [...s.bills.bills].sort((a,b)=>a.dueDate<b.dueDate?-1:a.dueDate>b.dueDate?1:a.id<b.id?-1:a.id>b.id?1:0)){if(b.voidedAt||b.amountCents<=b.paidCents)continue;const pending=b.amountCents-b.paidCents;const reserve=annual.find(a=>a.billId===b.id);let covered=0;if(reserve?.fundId){const f=summary.funds.find(f=>f.id===reserve.fundId&&!f.archived&&!f.restricted&&!f.goalId&&!isCashFund(f)&&f.kind!=='emergency');if(f){const used=usedReserve.get(f.id)??0;covered=Math.min(pending,Math.max(0,f.balanceCents-used));usedReserve.set(f.id,used+covered);}}
 obligations.push({id:b.id,quotaKey:b.debtId?'debt:'+b.debtId+':'+b.dueDate:b.seriesId?'series:'+b.seriesId+':'+(b.occurrenceDate??b.dueDate):'bill:'+b.id,dueDate:b.dueDate,pendingCents:pending,coveredCents:covered,destination:{pathname:'/bills',params:{view:'calendar',date:b.dueDate,billId:b.id,...(b.debtId?{scope:'debts'}:{})}}});}
 const seen=new Set(s.bills.bills.filter(b=>b.seriesId).map(b=>'series:'+b.seriesId+':'+(b.occurrenceDate??b.dueDate)));
 for(const series of s.bills.series.filter(s=>s.active)){let next=series.nextDate;let count=0;try{if(!validDate(next)||!Number.isSafeInteger(series.amountCents)||series.amountCents<=0)throw Error('schedule');while(next<=horizon&&(!series.endDate||next<=series.endDate)){if(++count>512){incompleteSeries=true;break;}const key='series:'+series.id+':'+next;if(!seen.has(key))obligations.push({id:key,quotaKey:key,dueDate:next,pendingCents:series.amountCents,destination:{pathname:'/bills',params:{view:'calendar',date:next}}});const future=nextBillDate({...series,nextDate:next});if(future<=next)throw Error('schedule');next=future;}}catch{incompleteSeries=true;}}
 for(const d of s.debts.debts){if(d.archived||d.balanceCents<=0)continue;const linked=s.bills.bills.filter(b=>b.debtId===d.id&&!b.voidedAt);const scheduled=linked.some(b=>validDate(b.dueDate)&&b.amountCents>0&&(b.dueDate>=today||b.paidCents<b.amountCents));let minimum:number|null=minimumRemaining(d);if(d.minimumCents!==null&&d.dueDate){const equivalent=linked.filter(b=>b.dueDate===d.dueDate&&b.amountCents>=d.minimumCents!);if(equivalent.length)minimum=Math.min(d.balanceCents,Math.max(0,d.minimumCents-Math.max(d.cyclePaidCents,...equivalent.map(b=>b.paidCents))));}if(minimum===0)continue;
 if(!scheduled&&(minimum===null||!d.dueDate||!validDate(d.dueDate))){pendingDebts.push({id:d.id,dueDate:d.dueDate});continue;}
 if(minimum!==null&&minimum>0&&d.dueDate&&validDate(d.dueDate))obligations.push({id:'debt:'+d.id,quotaKey:'debt:'+d.id+':'+d.dueDate,dueDate:d.dueDate,pendingCents:minimum,destination:{pathname:'/(tabs)/my-debts',params:{tab:'calendar'}}});}
 const incompleteFunds=summary.funds.filter(f=>!f.archived&&( !['savings','emergency','budget'].includes(f.kind)||!Number.isSafeInteger(f.balanceCents))).map(f=>f.id);
 const month=today.slice(0,7),saved=s.budgets.find(b=>!b.deletedAt&&b.plan.month===month);const budgetExcess:WellbeingInput['budgetExcess']=[];
 const expenses=movements.filter(m=>m.kind==='expense');
 for(const b of s.money.budgets.filter(b=>b.month===month)){budgetExcess.push({id:b.categoryId,period:month,category:s.money.categories.find(c=>c.id===b.categoryId)?.name??'Categoría',limit:b.amountCents,spent:expenses.filter(m=>m.date.startsWith(month)&&m.categoryId===b.categoryId).reduce((a,m)=>a+m.amountCents,0)});}
 if(saved&&!saved.plan.transferOnly)for(const row of leaves(saved.plan.rows).filter(r=>!r.fundIds.length)){budgetExcess.push({id:row.id,period:month,category:row.name,limit:row.amountCents,spent:expenses.filter(m=>m.date.startsWith(month)&&row.ledgerIds.includes(m.categoryId??'')).reduce((a,m)=>a+m.amountCents,0)});}
 const daily=saved?dailySpending(saved.plan,dailyFacts({today,money:s.money,bills:s.bills,funds:{...s.funds,funds:summary.funds}})):null;
 if(daily?.comparable)budgetExcess.push({id:'daily-spending',period:today,category:'Gastos cotidianos de hoy',limit:daily.limitCents!,spent:daily.spentCents!});
 return {today,scope:'personal',state:'ready',liquidCents:summary.available+(summary.cash??0),balanceRecorded:!!choices.balance?.value||movements.some(m=>m.kind==='income'||m.kind==='loan')||summary.available>0||(summary.cash??0)>0,obligations,unknownCommitments:pendingDebts.length>0||incompleteFunds.length>0||incompleteSeries,nextIncome:dates[0]??null,incomeVariable:choices.incomeVariable?.value===true&&!dates[0],dailyBudget:daily?.comparable?{limitCents:daily.limitCents!,spentCents:daily.spentCents!,reservedCents:0,comparable:true}:null,history:expenses.filter(m=>(!daily?.comparable||daily.categoryIds.includes(m.categoryId??''))&&m.paymentMethod!=='credit'&&!s.bills.payments.some(p=>!p.reversed&&p.movementId===m.id)).map(m=>({date:m.date,cents:m.amountCents})),budgetExcess,pendingDebts,hasDebtHistory:s.debts.debts.length>0,budgetState:s.budgets.some(b=>!b.deletedAt)||s.money.budgets.length?'confirmed':'template',incompleteFunds,goals:s.goals.goals.map(g=>({id:g.id,active:!g.archived,dueDate:g.desiredDate,target:g.targetCents,saved:summary.funds.find(f=>f.goalId===g.id)?.balanceCents??g.savedCents})),push,choices};
}
