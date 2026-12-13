import {usePaymentSchedule,PaymentSchedule} from './PaymentSchedule';
import {CardCycles} from '../credit/CardCycles';
import {useAccountScope} from '../money/accountScope';
import {DebtDeleteAction} from './DebtDeleteAction';
import {DebtViewButtons} from './DebtViewButtons';
import {ScheduledCollections} from './ScheduledCollections';
import BillsScreen from '../bills/BillsScreen';
import {getMoneyStore} from '../money/localStore';
import type {MoneyStore} from '../money/store';
import type {Category,IncomeSchedule} from '../money/types';
import {MovementForm} from '../money/MovementForm';
import { useTheme } from '../../design/ThemeProvider';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, View } from 'react-native';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { userMessage } from '../../core/errors';
import { addAmounts } from '../../core/money';
import { ActionButton, Body, Card, Screen, SectionHeading } from '../../ui/components';
import { formatMoney, localToday } from '../money/domain';
import { ErrorNotice, Field, Sheet } from '../money/fields';
import { refreshBills } from '../bills/runtime';
import type { Bill } from '../bills/types';
import { DebtForm } from './DebtForm';
import { DebtPaymentForm } from './DebtPaymentForm';
import { DebtSimulators } from './DebtSimulators';
import { debtWarnings, minimumRemaining } from './domain';
import { getDebtStore } from './localStore';
import type { DebtStore } from './store';
import { debtLabels, type Debt, type DebtPayment, type DebtSnapshot } from './types';
const empty:DebtSnapshot={debts:[],payments:[],events:[],plans:[],movements:[],bills:[]};
export default function DebtsScreen(){
 const {colors}=useTheme();
 const personal=useAccountScope()==='personal';
 const focused=useIsFocused();const params=useLocalSearchParams<{debtId?:string;billId?:string;tab?:string;scheduleDebtId?:string;edit?:string;create?:string}>();const handled=useRef('');
 const [schedules,setSchedules]=useState<IncomeSchedule[]>([]);
 const [ledger,setLedger]=useState<MoneyStore|null>(null),[categories,setCategories]=useState<Category[]>([]),[otherMovement,setOtherMovement]=useState(false);
 const [store,setStore]=useState<DebtStore|null>(null);const [data,setData]=useState(empty);const [tab,setTab]=useState(params.scheduleDebtId||params.tab==='calendar'?'calendar':personal&&params.tab==='credit'?'credit':(params.tab==='simulator'||params.tab==='tools')?'simulator':params.tab==='bills'?'bills':params.tab==='scheduled'?'scheduled':'debts');const [archived,setArchived]=useState(false);
 const [error,setError]=useState('');const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);const [form,setForm]=useState<Debt|true|null>(null);
 useEffect(()=>{if(!personal&&tab==='credit')setTab('debts');},[personal,tab]);
 const [historyLimit,setHistoryLimit]=useState(50);
 const [detailId,setDetailId]=useState<string|null>(null);const [reason,setReason]=useState('');const [payment,setPayment]=useState<{debt:Debt;bill?:Bill}|null>(null);
 const {schedule,setSchedule}=usePaymentSchedule(focused,personal,params,store,data,setTab,setForm,setDetailId,setError);
 const load=useCallback(async()=>{
  const s=await getDebtStore();const snapshot=await s.snapshot();const money=await getMoneyStore();setLedger(money);const moneyData=await money.snapshot();setCategories(moneyData.categories);setSchedules(moneyData.schedules);setStore(s);setData(snapshot);
  const key=`${params.debtId??''}:${params.billId??''}`;
  if(params.debtId&&params.edit!=='1'&&!params.scheduleDebtId&&handled.current!==key){
   handled.current=key;const d=snapshot.debts.find(d=>d.id===params.debtId);const b=snapshot.bills.find(b=>b.id===params.billId);
   if(d&&!params.billId){setTab('debts');setDetailId(d.id);setReason('');}
   else if(d&&b&&!b.voidedAt&&b.amountCents>b.paidCents)setPayment({debt:d,bill:b});else setError('Revisa la deuda y factura seleccionadas; puede que ya estén pagadas o hayan cambiado.');
  }
  return snapshot;
 },[params.debtId,params.billId,params.edit,params.scheduleDebtId]);
 useEffect(()=>{if(!focused)return;let active=true;const refresh=()=>{void load().catch(()=>{if(active)setError('No pudimos cargar las deudas cifradas. Vuelve a abrir esta sección.');});};refresh();const subscription=AppState.addEventListener('change',state=>{if(state==='active')refresh();});return()=>{active=false;subscription.remove();};},[focused,load]);

 async function refreshed(){await load();const result=await refreshBills();return result.reminderMessage.startsWith('No se pudieron')?result.reminderMessage:'';}
 async function action(task:()=>Promise<unknown>,message:string){if(busy)return;setBusy(true);setError('');try{await task();const warning=await refreshed();setNotice([message,warning].filter(Boolean).join(' '));}catch(e){setError(userMessage(e));}finally{setBusy(false);}}
 const summary=useMemo(()=>{try{const active=data.debts.filter(d=>!d.archived);return {total:addAmounts(...active.map(d=>d.balanceCents)),minimum:addAmounts(...active.map(d=>minimumRemaining(d)).filter(v=>v!==null)),unknown:active.filter(d=>d.balanceCents>0&&(d.minimumCents===null||!d.dueDate)).length,error:''};}catch{return {total:null,minimum:null,unknown:0,error:'El total excede el rango monetario. Revisa los saldos.'};}},[data.debts]);
 const detail=data.debts.find(d=>d.id===detailId);const today=localToday();const active=data.debts.filter(d=>!d.archived&&d.balanceCents>0);
 function row(d:Debt){return <Pressable key={d.id} accessibilityRole="button" accessibilityLabel={`Deuda ${d.name}, saldo ${formatMoney(d.balanceCents)}, mínimo ${d.minimumCents===null?'desconocido':formatMoney(d.minimumCents)}, vencimiento ${d.dueDate??'desconocido'}`} onPress={()=>{setDetailId(d.id);setReason('');setError('');}}><Card row><Body style={{fontWeight:'800'}}>{d.name}</Body><Body muted>{debtLabels[d.kind]}</Body><Body>Saldo registrado: {formatMoney(d.balanceCents)}</Body><Body>APR base: {d.annualRateBps===null?'Sin confirmar':`${(d.annualRateBps/100).toFixed(2)}%`} · Mínimo: {d.minimumCents===null?'Sin confirmar':formatMoney(d.minimumCents)}</Body><Body>Vencimiento: {d.dueDate??'Sin confirmar'}</Body>{debtWarnings(d,today).map(message=><Body key={message} muted>{message}</Body>)}</Card></Pressable>;}
 return <Screen back title="Mis deudas" demo={false} subtitle="Deudas registradas y alternativas para organizarlas.">
  {otherMovement&&ledger?<MovementForm kind="loan" allowedKinds={['loan','debt_payment']} categories={categories} store={ledger} close={()=>setOtherMovement(false)} saved={async()=>{await load();setNotice('Transacción guardada. Si corresponde a una deuda, revisa y vincula el pago desde su ficha.');}}/>:null}
  <ErrorNotice message={error}/>{notice?<Card row><Body>{notice}</Body></Card>:null}
  {tab==='credit'?(personal&&ledger&&store?<CardCycles data={data} ledger={ledger} refresh={load} back={()=>setTab('debts')} edit={d=>setForm(d??true)} payment={debt=>setPayment({debt})} calendar={()=>setTab('calendar')}/>:null):<>
  <View style={{alignSelf:'flex-start'}}><ActionButton title="Añadir deuda" icon="add-outline" testID="add-debt" onPress={()=>setForm(true)}/></View>
  {personal&&tab==='debts'?<ActionButton title="Corte y pago de tarjetas" secondary onPress={()=>setTab('credit')}/>:null}
  <DebtViewButtons value={tab} onChange={setTab}/>
  </>}
  {tab==='scheduled'&&ledger?<ScheduledCollections store={ledger} schedules={schedules} saved={async()=>{await load();}}/>:null}
  {tab==='bills'?<BillsScreen embedded/>:null}
  {tab==='notices'?<><Card row><Body style={{fontWeight:'700'}}>Avisos de tus deudas</Body><Body>Revisa vencimientos, mínimos y datos pendientes. No son anuncios ni mensajes de cobro externos.</Body></Card>{active.map(d=><Card row key={d.id}><Body style={{fontWeight:'700'}}>{d.name}</Body>{debtWarnings(d,today).map(message=><Body key={message}>{message}</Body>)}{!debtWarnings(d,today).length?<Body>No hay advertencias con los datos registrados.</Body>:null}</Card>)}<ActionButton title="Facturas y recordatorios de deudas" icon="notifications-outline" onPress={()=>router.push({pathname:'/bills',params:{scope:'debts'}})}/></>:null}

  {!store?<ActivityIndicator accessibilityLabel="Cargando deudas cifradas"/>:null}
  {tab==='debts'?<>
   <Card row style={{backgroundColor:colors.mint}}><Body style={{fontWeight:'700'}}>Total de deudas registradas</Body><Body style={{fontSize:30,lineHeight:40,fontWeight:'800'}}>{summary.total===null?'Revisar importes':formatMoney(summary.total)}</Body><Body>Mínimos pendientes conocidos del vencimiento actual: {summary.minimum===null?'Revisar importes':formatMoney(summary.minimum)}</Body>{summary.unknown?<Body>{summary.unknown} deuda(s) necesitan mínimo o vencimiento; el total de mínimos puede estar incompleto.</Body>:null}<Body muted>No es una consulta a tu entidad. Incluye el último saldo base que confirmaste y los pagos que indicaste que lo reducen. Las fechas no avanzan automáticamente.</Body><ErrorNotice message={summary.error}/></Card>
   <ActionButton title={archived?'Ver deudas actuales':'Ver deudas archivadas'} secondary onPress={()=>setArchived(!archived)}/>
   {data.debts.filter(d=>d.archived===archived).map(row)}{!data.debts.filter(d=>d.archived===archived).length?<Card row><Body>{archived?'No hay deudas archivadas.':'Aún no has registrado deudas. Puedes dejar vacíos los datos que no conozcas.'}</Body></Card>:null}
  </>:null}
  {tab==='calendar'?<>
   <Card row><Body>Calendario por vencimientos confirmados. Se resta únicamente lo que asignaste a ese vencimiento; pagar no cambia la próxima fecha. El mínimo es una referencia de tu estado, no un cálculo de la entidad.</Body></Card>
   {[...active].filter(d=>d.dueDate).sort((a,b)=>a.dueDate!.localeCompare(b.dueDate!)).map(d=><Card row key={d.id}><Body style={{fontWeight:'700'}}>{d.dueDate} · {d.name}</Body><Body>Mínimo pendiente: {minimumRemaining(d)===null?'Sin confirmar':formatMoney(minimumRemaining(d)!)}</Body><Body>{minimumRemaining(d)===0?'Mínimo registrado atendido; confirma el próximo estado.':d.dueDate!<today?'Atrasado según la fecha registrada.':d.dueDate===today?'Vence hoy.':'Próximo vencimiento registrado.'}</Body>{personal&&d.minimumCents===null?<ActionButton title="Programar pago" onPress={()=>setSchedule(d)}/>:null}<ActionButton title={`Revisar deuda: ${d.name}`} secondary onPress={()=>{setDetailId(d.id);setReason('');}}/></Card>)}
   {active.filter(d=>!d.dueDate).map(d=><Card row key={d.id}><Body>{d.name}: falta el vencimiento; no se inventa una fecha.</Body><ActionButton title={personal?"Programar pago":`Completar deuda: ${d.name}`} secondary onPress={()=>personal?setSchedule(d):setForm(d)}/></Card>)}
   {!active.length?<Card row><Body>No hay deudas activas con saldo pendiente.</Body></Card>:null}
  </>:null}
  {tab==='simulator'?<DebtSimulators debts={data.debts} onOtherMovement={()=>setOtherMovement(true)}/>:null}
  {personal&&schedule&&store?<PaymentSchedule key={schedule.id} debt={schedule} store={store} close={()=>setSchedule(null)}
    saved={async()=>{try{const warning=await refreshed();setNotice(['Vencimiento guardado en el calendario.',warning].filter(Boolean).join(' '));}
      catch{setError('Guardamos el vencimiento. Vuelve a abrir Mis deudas para actualizar el calendario.');}}}/>:null}
  {form&&store?<DebtForm initial={form===true?undefined:form} store={store} saved={async()=>{const warning=await refreshed();setNotice(['Deuda guardada. Los pagos y cambios anteriores se conservan.',warning].filter(Boolean).join(' '));}} close={()=>setForm(null)}/>:null}
  {payment&&store?<DebtPaymentForm debt={payment.debt} initialBill={payment.bill} store={store} movements={data.movements} bills={data.bills} saved={async()=>{const warning=await refreshed();setNotice(['Pago asignado sin añadir otro gasto de compra. Revisa el saldo y el estado de avisos en Mis facturas.',warning].filter(Boolean).join(' '));}} close={()=>setPayment(null)}/>:null}
  {detail&&store?<Sheet title="Detalle de deuda" busy={busy} close={()=>setDetailId(null)}>
   <Body style={{fontWeight:'700'}}>{detail.name} · {debtLabels[detail.kind]}</Body><Body>Saldo registrado: {formatMoney(detail.balanceCents)}</Body><Body>Saldo base confirmado: {detail.balanceAsOf??'Fecha desconocida'}</Body><Body>APR base: {detail.annualRateBps===null?'Sin confirmar':`${(detail.annualRateBps/100).toFixed(2)}%`}</Body><Body>Vencimiento: {detail.dueDate??'Sin confirmar'} · Corte: {detail.closingDate??'Sin confirmar'}</Body><Body>Cargos facturados conocidos: {detail.feesCents===null?'Sin confirmar':formatMoney(detail.feesCents)} (ya incluidos en el saldo base)</Body>
   {detail.futureRateBps!==null?<Body>Nueva APR conocida: {(detail.futureRateBps/100).toFixed(2)}% desde {detail.rateChangeDate}</Body>:null}
   {detail.archived&&!busy?<ActionButton title="Actualizar estado de deuda archivada" secondary onPress={()=>{setForm(detail);setDetailId(null);}}/>:null}
   {!detail.archived&&!busy?<><ActionButton title="Ya lo hice: registrar pago" testID="debt-pay" onPress={()=>{setPayment({debt:detail});setDetailId(null);}}/><ActionButton title="Actualizar estado o condiciones" secondary onPress={()=>{setForm(detail);setDetailId(null);}}/>
    <ActionButton title="Abrir Mis facturas" secondary onPress={()=>{setDetailId(null);router.push('/bills');}}/></>:null}
   <DebtDeleteAction key={detail.id} debt={detail} busy={busy} remove={()=>void action(async()=>{await store.remove(detail.id,detail.version,true);setDetailId(null);},'Deuda eliminada. Pagos conservados y facturas pendientes vinculadas anuladas.')}/>
   <SectionHeading title="Historial de saldos" onSurface/><Body muted>Variación de saldos registrados, incluidos pagos y conciliaciones. No equivale a principal amortizado si falta el desglose. Los intereses nuevos solo se incorporan al confirmar un nuevo estado.</Body>
   {data.events.filter(e=>e.debtId===detail.id).slice(0,historyLimit).map(e=><Body key={e.id}>{e.effectiveDate??'Fecha desconocida'} · {e.kind==='opening'?'Saldo inicial':e.kind==='payment'?'Pago':e.kind==='reconcile'?'Conciliación':e.kind==='reversal'?'Reversión':e.kind==='archive'?'Archivada':'Condiciones'}: {formatMoney(e.balanceBefore)} → {formatMoney(e.balanceAfter)} · {e.reason}</Body>)}
   <SectionHeading title="Pagos vinculados" onSurface/>{data.payments.filter(p=>p.debtId===detail.id).slice(0,historyLimit).map(p=><PaymentHistory key={p.id} payment={p} debt={detail} busy={busy} reverse={()=>void action(()=>store.reverse(p.id,reason),'Vínculo revertido con historial conservado. Revisa saldo y facturas.')}/>)}
   {Math.max(data.events.filter(e=>e.debtId===detail.id).length,data.payments.filter(p=>p.debtId===detail.id).length)>historyLimit?<ActionButton title="Mostrar más historial de deuda" secondary onPress={()=>setHistoryLimit(historyLimit+50)}/>:null}
   <Field label="Motivo de reversión o archivo de deuda" value={reason} onChangeText={setReason} multiline/>
   {!detail.archived&&!detail.balanceCents&&!busy?<ActionButton title="Archivar deuda liquidada" secondary onPress={()=>void action(()=>store.archive(detail.id,detail.version,reason),'Deuda archivada; su historial se conserva.')}/>:null}
   <ErrorNotice message={error}/>
  </Sheet>:null}
 </Screen>;
}
function PaymentHistory({payment:p,debt,busy,reverse}:{payment:DebtPayment;debt:Debt;busy:boolean;reverse():void}){
 return <Card row><Body style={{fontWeight:'700'}}>{p.date} · {formatMoney(p.amountCents)} · {p.reversedAt?'Revertido':'Confirmado'}</Body><Body>Principal: {p.principalCents===null?'Desconocido':formatMoney(p.principalCents)} · Intereses: {p.interestCents===null?'Desconocidos':formatMoney(p.interestCents)} · Cargos: {p.feesCents===null?'Desconocidos':formatMoney(p.feesCents)}</Body><Body muted>Vencimiento asignado: {p.cycleDueDate??'Sin confirmar'}. Transacción: {p.movementId}</Body>
  {p.reversedAt?<Body>Motivo: {p.reversalReason}</Body>:<><Body muted>{p.createdMovement?'Revertir retira la transacción creado aquí y revierte sus vínculos de factura.':'Revertir solo deshace esta asignación; la transacción preexistente se conserva.'} {p.balanceRevision===debt.balanceRevision?'Se devuelve al saldo lo que este pago descontó.':'Hay un saldo confirmado posterior: se conserva ese saldo al revertir.'} Escribe el motivo debajo antes de confirmar.</Body>{!busy?<ActionButton title={`Revertir pago de deuda de ${formatMoney(p.amountCents)}`} secondary onPress={reverse}/>:null}</>}
 </Card>;
}

