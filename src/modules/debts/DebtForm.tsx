import {announceSaved} from '../../ui/saveFeedback';
import { DateField } from '../../ui/DateField';
import { useState } from 'react';
import { newId } from '../../core/id';
import { userMessage } from '../../core/errors';
import { parseAmount } from '../../core/money';
import { ActionButton, Body } from '../../ui/components';
import { inputAmount, localToday } from '../money/domain';
import { Choices, ErrorNotice, Field, Sheet } from '../money/fields';
import { parseRate } from './domain';
import { debtLabels, type Debt, type DebtInput, type DebtKind } from './types';
import type { DebtStore } from './store';
export function DebtForm({initial,store,saved,close}:{initial?:Debt;store:DebtStore;saved():Promise<void>;close():void}){
 const [id]=useState(()=>initial?.id??newId());const [name,setName]=useState(initial?.name??'');const [kind,setKind]=useState<DebtKind>(initial?.kind??'credit_card');
 const [balance,setBalance]=useState(initial?inputAmount(initial.balanceCents):'');
 const [rate,setRate]=useState(initial?.annualRateBps===null||initial?.annualRateBps===undefined?'':inputAmount(initial.annualRateBps));
 const [minimum,setMinimum]=useState(initial?.minimumCents===null||initial?.minimumCents===undefined?'':inputAmount(initial.minimumCents));
 const [due,setDue]=useState(initial?.dueDate??'');const [closing,setClosing]=useState(initial?.closingDate??'');
 const [fees,setFees]=useState(initial?.feesCents===null||initial?.feesCents===undefined?'':inputAmount(initial.feesCents));
 const [futureRate,setFutureRate]=useState(initial?.futureRateBps===null||initial?.futureRateBps===undefined?'':inputAmount(initial.futureRateBps));const [changeDate,setChangeDate]=useState(initial?.rateChangeDate??'');
 const [advanced,setAdvanced]=useState(false);const [reconcile,setReconcile]=useState('no');const [reason,setReason]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 async function save(){if(busy)return;setBusy(true);setError('');try{
  if(kind==='credit_card'&&closing.trim()&&(closing.trim()>localToday()||(due.trim()&&closing.trim()>=due.trim()))){
    setError('Usa el corte del último estado, no una fecha futura. Debe ser anterior al vencimiento.');return;
  }
  const d:DebtInput={id,name:name.trim()||debtLabels[kind],kind,balanceCents:parseAmount(balance.trim()),balanceAsOf:initial?(reconcile==='yes'?localToday():initial.balanceAsOf):localToday(),annualRateBps:rate.trim()?parseRate(rate):null,minimumCents:minimum.trim()?parseAmount(minimum.trim()):null,dueDate:due.trim()||null,closingDate:closing.trim()||null,feesCents:fees.trim()?parseAmount(fees.trim()):null,futureRateBps:futureRate.trim()?parseRate(futureRate):null,rateChangeDate:changeDate.trim()||null};
  if(initial)await store.edit(d,initial.version,reason,reconcile==='yes');else await store.create(d);announceSaved();await saved();close();
 }catch(e){setError(userMessage(e));}finally{setBusy(false);}}
 return <Sheet title={initial?'Actualizar deuda':'Añadir deuda'} close={close} busy={busy}>
  <Choices<DebtKind> label="Deuda" value={kind} options={Object.entries(debtLabels) as [DebtKind,string][]} onChange={setKind}/>
  <Field label="Entidad o nombre para identificarla (opcional)" testID="debt-name" value={name} onChangeText={setName}/>
  <Body muted>Se guardará como {debtLabels[kind]}{name.trim()?` · ${name.trim()}`:''}.</Body>
  {kind==='credit_card'?<Body muted>Registra lo que debes hoy, incluso si son $0. El límite de crédito no es un ingreso. Registra la compra una vez como gasto a crédito y el abono como pago de deuda.</Body>:null}
  <Field label="Saldo total pendiente (USD)" testID="debt-balance" value={balance} onChangeText={setBalance} decimal/>

  <Field label="Tasa anual APR (%, vacío si no la conoces)" testID="debt-rate" value={rate} onChangeText={setRate} decimal/>
  {kind==='credit_card'?<>
    <DateField label="Fecha de corte del último estado" testID="credit-cut" value={closing} onChangeText={setClosing}/>
    <Body muted>El corte cierra el ciclo. Copia del mismo estado la fecha de vencimiento y el mínimo original, sin restar abonos.</Body>
  </>:null}
  <Field label={kind==='credit_card'?'Mínimo original del estado (USD, opcional)':'Pago mínimo mensual (USD, opcional)'} testID="debt-minimum" value={minimum} onChangeText={setMinimum} decimal/>
  <DateField label="Fecha de vencimiento" testID="debt-due" value={due} onChangeText={setDue}/>
  <Body muted>Fecha límite del próximo pago. El saldo que introduces se registra como conocido hoy; en una deuda existente se conserva la referencia anterior salvo que confirmes un nuevo saldo.</Body>
  <Body muted>El saldo total debe incluir los intereses y cargos ya facturados. Los pagos posteriores lo ajustan; no añadimos intereses reales automáticamente. Un campo vacío significa desconocido; cero significa cero confirmado.</Body>

  <ActionButton title={advanced?'Ocultar detalles opcionales':kind==='credit_card'?'Mostrar cargos y tasa futura':'Mostrar corte, cargos y tasa futura'} secondary onPress={()=>setAdvanced(!advanced)}/>
  {advanced?<>{kind!=='credit_card'?<DateField label="Fecha de corte (opcional)" value={closing} onChangeText={setClosing}/>:null}<Field label="Cargos conocidos ya incluidos en el saldo (USD, opcional)" value={fees} onChangeText={setFees} decimal/>
   <Field label="Nueva APR conocida (%, opcional)" value={futureRate} onChangeText={setFutureRate} decimal/><DateField required={!!futureRate.trim()} label="Fecha efectiva de la nueva APR" value={changeDate} onChangeText={setChangeDate}/><Body muted>No se predicen tasas. Guarda un cambio futuro solo si lo conoces por tu contrato o aviso de la entidad.</Body></>:null}
  {initial?<><Choices label="¿Es un nuevo saldo confirmado?" value={reconcile} options={[[ 'no','Solo cambiar condiciones'],['yes','Conciliar con nuevo estado']]} onChange={setReconcile}/><Body muted>Conciliar sustituye el saldo registrado por el del nuevo estado, sin volver a descontar pagos antiguos. La fecha debe incluir los pagos registrados. Las facturas preparadas no cambian automáticamente. Un saldo positivo confirmado reactiva una deuda archivada.</Body><Field label="Motivo de actualización de deuda" value={reason} onChangeText={setReason} multiline/></>:null}
  <ErrorNotice message={error}/>{!busy?<ActionButton title="Guardar deuda" testID="debt-save" onPress={()=>void save()}/>:null}
 </Sheet>;
}

