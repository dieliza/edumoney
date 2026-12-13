import {useEffect,useRef,useState} from 'react';
import {router} from 'expo-router';
import {parseAmount} from '../../core/money';
import {userMessage} from '../../core/errors';
import {ActionButton,Body} from '../../ui/components';
import {DateField} from '../../ui/DateField';
import {inputAmount,localToday,validDate} from '../money/domain';
import {ErrorNotice,Field,Sheet} from '../money/fields';
import type {Debt,DebtSnapshot} from './types';
import type {DebtStore} from './store';

type Params={tab?:string;scheduleDebtId?:string;debtId?:string;billId?:string;edit?:string;create?:string};
export function usePaymentSchedule(focused:boolean,personal:boolean,params:Params,store:DebtStore|null,
  data:DebtSnapshot,setTab:(tab:string)=>void,setForm:(d:Debt|true|null)=>void,
  detail:(id:string|null)=>void,setError:(message:string)=>void){
  const [schedule,setSchedule]=useState<Debt|null>(null);
  const handled=useRef('');
  const {tab,edit,debtId,billId,create,scheduleDebtId}=params;
  const target=scheduleDebtId||(edit==='1'&&!billId?debtId:undefined);
  useEffect(()=>{
    if(!focused||billId)return;
    const destination=target?'schedule':create==='1'?'create':tab;
    if(!destination){handled.current='';return;}
    if(!['schedule','create','calendar','credit','scheduled'].includes(destination))return;
    if((destination==='schedule'||destination==='create')&&!store)return;
    const key=JSON.stringify([destination,target]);
    if(handled.current===key)return;
    handled.current=key;
    const clear:Record<string,undefined>={tab:undefined};
    if(destination==='schedule'){
      detail(null);
      setTab('calendar');
      clear.scheduleDebtId=undefined;
      if(edit==='1'){clear.edit=undefined;clear.debtId=undefined;}
      const debt=data.debts.find(d=>d.id===target&&!d.archived&&d.balanceCents>0);
      if(!personal||!debt)setError('No se encontró esta deuda activa. Revisa tu calendario de pagos.');
      else if(debt.minimumCents===null||!debt.dueDate||!validDate(debt.dueDate)){
        setError('');setSchedule(debt);
      }
    }else if(destination==='create'){
      clear.create=undefined;setTab('debts');
      if(personal){detail(null);setForm(true);}
    }else{
      setTab(destination==='credit'&&!personal?'debts':destination);
    }
    router.setParams(clear);
  },[focused,personal,tab,edit,debtId,billId,create,target,store,data,detail,setTab,setForm,setError]);
  return {schedule,setSchedule};
}

type Props={debt:Debt;store:DebtStore;close():void;saved():Promise<void>};
export function PaymentSchedule({debt,store,close,saved}:Props){
  const card=debt.kind==='credit_card';
  const [minimum,setMinimum]=useState(debt.minimumCents===null?'':inputAmount(debt.minimumCents));
  const [due,setDue]=useState(debt.dueDate??'');
  const [cut,setCut]=useState(debt.closingDate??'');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  async function confirm(){
    if(saving.current)return;
    const date=due.trim(),closing=cut.trim(),value=minimum.trim().replace(',','.');
    if(!/^\d+(?:\.\d{1,2})?$/.test(value)){setMessage('Escribe el importe con hasta dos decimales.');return;}
    if(!validDate(date)){setMessage('Selecciona la fecha de vencimiento.');return;}
    if(card&&closing&&(!validDate(closing)||closing>=date||closing>localToday())){
      setMessage('El corte debe ser hoy o antes y anterior al vencimiento.');return;
    }
    saving.current=true;setBusy(true);setMessage('');
    try{
      await store.edit({...debt,minimumCents:parseAmount(value),dueDate:date,
        closingDate:card?closing||null:debt.closingDate},debt.version,'Programar vencimiento en el calendario de pagos',false);
    }catch(error){
      setMessage(userMessage(error));setBusy(false);saving.current=false;return;
    }
    close();
    await saved();
  }
  return <Sheet title="Programar pago" busy={busy} close={close}>
    <Body style={{fontWeight:'800',fontSize:18}}>{debt.name}</Body>
    <Body>El vencimiento aparecerá en tu calendario de Mis deudas. Guardarlo no envía dinero ni marca el pago como realizado.</Body>
    <Field label={card?'Pago mínimo del estado (USD)':'Importe de la cuota (USD)'} value={minimum}
      onChangeText={setMinimum} testID="schedule-minimum" required decimal/>
    <DateField label="Fecha de vencimiento" value={due} onChangeText={setDue} testID="schedule-due"/>
    {card?<><DateField label="Fecha de corte (opcional)" value={cut} onChangeText={setCut} testID="schedule-cut"/>
      <Body muted>Usa las fechas y el mínimo original del mismo estado de cuenta.</Body></>:null}
    <ErrorNotice message={message}/>
    {!busy?<ActionButton title="Guardar en el calendario" testID="schedule-save" onPress={()=>void confirm()}/>:null}
  </Sheet>;
}
