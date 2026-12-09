import {useEffect,useState} from 'react';
import {router} from 'expo-router';
import {ActionButton,Body,Card,SectionHeading} from '../../../ui/components';
import {onDataCommitted} from '../../../storage/changeEvents';
import {userMessage} from '../../../core/errors';
import {validMonth} from '../../money/domain';
import {allBusinessPayables} from './reminders';
import {invoicePending,paymentDate,type PayablesData} from './schedule';
export function PayablesCalendar({month,upcoming=false}:{month?:string;upcoming?:boolean}){const[data,setData]=useState<PayablesData>(),[error,setError]=useState('');useEffect(()=>{let live=true,epoch=0;const refresh=()=>{const ticket=++epoch;void allBusinessPayables().then(d=>{if(live&&ticket===epoch){setData(d);setError('');}}).catch(e=>{if(live)setError(userMessage(e));});};refresh();const off=onDataCommitted(refresh);return()=>{live=false;off();};},[]);if(!month&&!upcoming||month&&!validMonth(month))return null;const rows=data?.invoices.filter(i=>invoicePending(i,data.payments)&&(!month||paymentDate(i).startsWith(month))).sort((a,b)=>paymentDate(a).localeCompare(paymentDate(b)))??[];return <Card><SectionHeading title="Pagos programados del negocio" onSurface/>{error?<Body>{error}</Body>:null}{!rows.length?<Body>No hay pagos de negocio programados para este período.</Body>:rows.map(i=><Card row key={i.holderId+':'+i.id}><Body style={{fontWeight:'700'}}>Pago: {paymentDate(i)} · {data?.providers.find(p=>p.id===i.providerId)?.name??'Proveedor'}</Body><Body>Factura {i.reference} · Vencimiento: {i.dueOn}</Body><ActionButton title="Revisar factura o confirmar pago" secondary onPress={()=>router.push({pathname:'/business-obligations',params:{section:'payables',holderId:i.holderId,invoiceId:i.id}})}/></Card>)}</Card>;}
