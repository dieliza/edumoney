import {refreshPayableNotifications} from './notificationSetup';
import {useRef,useState} from 'react';
import {ActionButton,Body} from '../../../ui/components';
import {ErrorNotice,Sheet} from '../../money/fields';
import {userMessage} from '../../../core/errors';
import type {PayableInvoice} from './domain';
import type {BusinessPayablesStore} from './store';
export function DeleteInvoiceConfirmation({invoice,store,close,done}:{invoice:PayableInvoice;store:BusinessPayablesStore;close():void;done():Promise<void>}){const lock=useRef(false),[busy,setBusy]=useState(false),[error,setError]=useState('');async function remove(){if(lock.current)return;lock.current=true;setBusy(true);try{await store.deleteInvoice(invoice.holderId,invoice.id,invoice.version);await done();void refreshPayableNotifications();}catch(e){setError(userMessage(e));}finally{lock.current=false;setBusy(false);}}return <Sheet title="Eliminar factura" close={close} busy={busy}><Body>¿Quieres eliminar la factura {invoice.reference}? Se quitará de pendientes y se cancelarán sus avisos. Los pagos ya registrados y su historial se conservarán.</Body>{invoice.cadence!=='none'&&!invoice.generatedFrom?<Body>También se detendrá la serie y se eliminarán sus facturas previstas que todavía no tengan pagos.</Body>:null}<ActionButton title="Sí, eliminar factura" onPress={()=>void remove()}/><ActionButton title="Conservar factura" secondary onPress={close}/><ErrorNotice message={error}/></Sheet>;}
