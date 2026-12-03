import { Body,Card } from '../../../ui/components';
import { RecordForm,type InputSpec } from '../obligations/RecordForm';
import { show } from '../obligations/Forms';
import { compareScenario } from './domain';
import type { panel } from './domain';
import type { PlanningStore } from './store';
import { planningFieldHelp, planningRecordNoteHelp } from './help';
import type { CalendarItem,CashEvent,Plan,PlanningSnapshot,Scenario,TaxPayment,Treatment } from './types';
const field=(key:string,label:string,nullable=false):InputSpec=>({key,label,nullable});
const money=(key:string,label:string):InputSpec=>({key,label,money:true});
const choice=(key:string,label:string,options:readonly (readonly [string,string])[]):InputSpec=>({key,label,options});
const answers=[['pending','Pendiente'],['yes','Sí, confirmado'],['no','No']] as const;
const empty=[['','Sin vínculo']] as const;
const note=field('note','Nota y fundamento del registro');
export type Editor='cashPlan'|'taxPlan'|'profile'|'treatment'|'cash'|'payment'|'scenario'|'calendar';
function withPlanningHelp(editor: Editor, fields: InputSpec[]): InputSpec[] {
 const copy: Readonly<Record<string, string>> = planningFieldHelp[editor];
 return fields.map(spec => {
  const text = spec.key === 'note' ? planningRecordNoteHelp : copy[spec.key];
  if (!text) return spec;
  const help: NonNullable<InputSpec['help']> = editor === 'profile' && spec.key === 'ivu'
   ? { text, source: 'https://hacienda.pr.gov/comerciantes/impuesto-sobre-ventas-y-uso-ivu', sourceLabel: 'Información oficial de Hacienda sobre el IVU' }
   : { text };
  return { ...spec, help };
 });
}
export function Forms({editor,plan,data,store,entryId,editingId,base,done}:{editor:Editor;plan:Plan;data:PlanningSnapshot;store:PlanningStore;entryId?:string;editingId?:string;base:ReturnType<typeof panel>;done():void}){
 const h=plan.holderId;
 if(['cashPlan','taxPlan','profile'].includes(editor)){
  const old=data.records.plan.find(r=>!r.voidedAt&&r.value.holderId===h&&r.value.year===plan.year);
  const fields=editor==='cashPlan'?[field('openingDate','Fecha base AAAA-MM-DD, al comenzar ese día'),money('openingCashCents','Efectivo inicial declarado, puede ser negativo'),choice('cashComplete','¿Conciliación de efectivo completa para este titular?',answers),choice('defaultOperating','¿Todos los registros sin clasificación especial son operaciones?',answers),field('notes','Alcance de las cuentas y pendientes')]:editor==='taxPlan'?[choice('taxScope','Alcance de la proyección',[['pr','Puerto Rico'],['federal','Federal'],['combined','PR y federal combinados']]),money('annualTaxCents','Contribución anual proyectada total, declarada por ti'),field('taxBasis','Fundamento, cálculo y reglas de esa proyección'),money('creditsCents','Otras retenciones o créditos aplicables, sin repetir estimadas'),choice('paymentsComplete','¿Registraste todas las estimadas del año y alcance?',answers),money('taxReserveAllocatedCents','Parte de la reserva contributiva asignada a esta proyección')]:[choice('ivu','¿Tiene obligaciones de IVU?',answers),choice('contractors','¿Paga a contratistas?',answers),choice('employees','¿Tiene empleados?',answers),choice('estimatedSchedule','Régimen declarado para fechas base de estimada PR',[['pending','Pendiente'],['individual','Individuo'],['corporation','Corporación'],['manual','Fechas específicas / otro régimen']]),choice('calendarYear','¿El año contributivo comienza el 1 de enero?',answers)];
  return <><Card><Body>{editor==='taxPlan'?'Este panel calcula saldo y reserva desde tu proyección anual documentada. No aplica una tasa genérica a la ganancia. Puedes introducir tu propio cálculo sin requisito de CPA.':editor==='cashPlan'?'El resultado usa todo el año hasta el corte; el efectivo usa la fecha base y las transacciones posteriores. El saldo inicial no debe volver a incluir esos transacciones.':'Se preparan fechas base según tus respuestas. Falta confirmar feriados, prórrogas y regímenes especiales. Configura empleados, pagos registrados y obligaciones patronales en Nómina.'}</Body></Card><RecordForm<Plan> initial={plan} fields={withPlanningHelp(editor,fields)} save={v=>store.save('plan',{...v,id:old?.value.id??plan.id,profileVersion:editor==='taxPlan'?data.ledger.holders.find(h=>h.id===plan.holderId)!.version:plan.profileVersion},old?.version??0)} close={done}/></>;
 }
 if(editor==='treatment'){
  const entry=data.ledger.entries.find(e=>e.id===entryId)!;
  const old=data.records.treatment.find(r=>!r.voidedAt&&r.value.entryId===entryId);
  const initial:Treatment=old?.value??{id:'',holderId:h,entryId:entry.id,entryVersion:entry.version,role:'pending',note:''};
  return <><Body>{entry.description} · {show(entry.amountCents)}</Body><RecordForm<Treatment> initial={initial} fields={withPlanningHelp(editor, [choice('role','Efecto económico',[['pending','Pendiente'],['operating','Operación: venta o gasto operativo'],['equipment','Equipo / activo, antes de depreciación'],['tax','Contribución o remesa, fuera de operación'],['financing','Financiación / principal'],['owner','Aportación o retiro del titular']]),note])} save={v=>store.save('treatment',{...v,id:old?.value.id??v.id,entryVersion:entry.version},old?.version??0)} close={done}/></>;
 }
 if(editor==='cash'){
  const old=data.records.cash.find(r=>r.value.id===editingId),initial:CashEvent=old?.value??{id:'',holderId:h,date:'',direction:'out',amountCents:null,kind:'other',movementId:null,movementVersion:null,reference:'',note:''};
  const available=data.ledger.movements.filter(m=>!m.deletedAt&&!data.ledger.entries.some(e=>e.movementId===m.id));
  return <><Card><Body>Añade solo efectivo que no esté ya en ingresos, gastos o pagos estimados del panel. Este registro no crea otra transacción en Mi dinero. Principal, capital y liquidación de compras ya registradas no son otra venta o gasto; desglosa intereses u operaciones por separado.</Body></Card><RecordForm<CashEvent> initial={initial} fields={withPlanningHelp(editor,[field('date','Fecha AAAA-MM-DD'),choice('direction','Dirección',[['in','Entrada de efectivo'],['out','Salida de efectivo']]),money('amountCents','Importe confirmado'),choice('kind','Concepto sin otro efecto en resultado',[['capital','Aportación o retiro de capital'],['loan','Préstamo recibido'],['repayment','Pago de principal'],['card_payment','Liquidación de compras ya registradas'],['equipment','Pago de activo ya registrado'],['other','Otro ajuste sin efecto en resultado, justificar']]),choice('movementId','Transacción previo opcional',[...empty,...available.map(m=>[m.id,`${m.date} · ${m.description} · ${show(m.amountCents)}`] as const)]),field('reference','Referencia única del efectivo'),note])} save={v=>{const m=available.find(m=>m.id===v.movementId);return store.save('cash',{...v,id:old?.value.id??v.id,movementId:v.movementId||null,movementVersion:m?.version??null},old?.version??0);}} close={done}/></>;
 }
 if(editor==='payment'){
  const old=data.records.payment.find(r=>r.value.id===editingId),initial:TaxPayment=old?.value??{id:'',holderId:h,year:plan.year,date:'',jurisdiction:'pr',amountCents:null,status:'pending',cash:'pending',entryId:null,entryVersion:null,reference:'',note:''};
  const entries=data.ledger.entries.filter(e=>e.holderId===h&&e.kind==='expense'&&!e.deletedAt&&!e.stale);
  return <><Card><Body>Separa el pago realizado de la proyección. Si vinculas un gasto existente, debe coincidir con el pago completo y se excluirá de ganancia operativa como contribución. Un pago separado reduce efectivo una sola vez; un pago anterior a la fecha base ya está cubierto por el efectivo inicial.</Body></Card><RecordForm<TaxPayment> initial={initial} fields={withPlanningHelp(editor, [field('date','Fecha del pago AAAA-MM-DD'),choice('jurisdiction','Jurisdicción',[['pr','Puerto Rico'],['federal','Federal']]),money('amountCents','Importe del pago estimado'),choice('status','Estado',[['pending','Pendiente de confirmar'],['paid','Pago realizado y confirmado']]),choice('cash','Dónde se refleja su efectivo',[['pending','Pendiente de conciliar'],['linked','Ya está en un gasto vinculado'],['separate','Pago separado, no incluido en otros registros']]),choice('entryId','Gasto existente si corresponde',[...empty,...entries.map(e=>[e.id,`${e.date} · ${e.description} · ${show(e.amountCents)}`] as const)]),field('reference','Referencia del pago, única para esta jurisdicción'),note])} save={v=>{const e=entries.find(e=>e.id===v.entryId);return store.save('payment',{...v,id:old?.value.id??v.id,entryId:v.entryId||null,entryVersion:e?.version??null},old?.version??0);}} close={done}/></>;
 }
 if(editor==='scenario'){
  const old=data.records.scenario.find(r=>r.value.id===editingId),initial:Scenario=old?.value??{id:'',holderId:h,year:plan.year,name:'',salesCents:null,expensesCents:null,collectionsCents:null,paymentsCents:null,equipmentCostCents:null,equipmentCashCents:null,taxChangeCents:null,assumptions:''};
  return <RecordForm<Scenario> initial={initial} fields={withPlanningHelp(editor, [field('name','Nombre del escenario'),money('salesCents','Cambio en ventas sin IVU, negativo para reducción'),money('expensesCents','Cambio en gastos comerciales operativos'),money('collectionsCents','Cambio en efectivo cobrado, incluidas ventas o cuentas previas'),money('paymentsCents','Cambio en efectivo pagado por operaciones'),money('equipmentCostCents','Costo adicional de equipo, antes de depreciación'),money('equipmentCashCents','Efectivo pagado por ese equipo'),money('taxChangeCents','Cambio contributivo asumido, no calculado automáticamente'),field('assumptions','Supuestos, plazo y explicación del escenario')])} simulate={v=>{const r=compareScenario(base,v);return [`Resultado antes de depreciación ${show(r.profitCents)}; cambio ${show(r.profitDelta)}.`,`Efectivo ${show(r.cashCents)}; cambio ${show(r.cashDelta)}; disponible tras reservas ${show(r.availableCents)}.`,`Saldo contributivo supuesto ${show(r.dueCents)}; faltaría reservar ${show(r.needReserveCents)}. Equipo pendiente/financiado del escenario ${show(r.assumedFinancingCents)}.`,...r.explanations];}} save={v=>store.save('scenario',{...v,id:old?.value.id??v.id},old?.version??0)} close={done}/>;
 }
 const old=data.records.calendar.find(r=>r.value.id===editingId),initial:CalendarItem=old?.value??{id:'',holderId:h,year:plan.year,name:'',date:null,source:'',status:'pending',completedDate:null,reference:'',note:''};
 return <RecordForm<CalendarItem> initial={initial} fields={withPlanningHelp(editor, [field('name','Obligación o trámite'),field('date','Vencimiento verificado AAAA-MM-DD, opcional',true),field('source','Fuente y vigencia del vencimiento'),choice('status','Estado',[['pending','Pendiente'],['done','Atendida con evidencia']]),field('completedDate','Fecha de atención AAAA-MM-DD, opcional',true),field('reference','Referencia de confirmación'),note])} save={v=>store.save('calendar',{...v,id:old?.value.id??v.id},old?.version??0)} close={done}/>;
}
