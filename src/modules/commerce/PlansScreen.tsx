import {useEffect,useRef,useState} from 'react';
import {Body,Screen,Card,ActionButton} from '../../ui/components';
import {ErrorNotice} from '../money/fields';
import {readNativeAccountAccess,type NativeAccess} from './nativeAccess';
const names={free:'Gratis',personal:'Personal',business:'Pro Negocio'};
export default function PlansScreen(){return <Screen title="Acceso de mi cuenta" demo={false}><PlansPanel/></Screen>;}
export function PlansPanel(){const [access,setAccess]=useState<NativeAccess>(),[error,setError]=useState(''),[busy,setBusy]=useState(false),working=useRef(false),mounted=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 async function check(){if(working.current)return;working.current=true;setBusy(true);setError('');setAccess(undefined);try{const result=await readNativeAccountAccess();if(mounted.current)setAccess(result);}catch(e){if(mounted.current)setError(e instanceof Error?e.message:'No se pudo verificar el acceso.');}finally{working.current=false;if(mounted.current)setBusy(false);}}
 return <Card><Body style={{fontWeight:'700'}}>Acceso registrado en EduMoney</Body><Body>Consulta el acceso asociado a tu cuenta. Se verifica en el servidor; tener un recibo o volver de una pantalla de compra no confirma por sí solo el acceso.</Body><ErrorNotice message={error}/>{busy?<Body>Verificando tu cuenta…</Body>:<ActionButton title="Consultar acceso adquirido de mi cuenta" secondary onPress={()=>void check()}/>}{access?<><Body>Acceso confirmado: {names[access.plan]}.</Body><Body muted>Compras activas verificadas: {access.activePurchases}. Reembolsadas: {access.refundedPurchases}. Comprobado: {new Date(access.verifiedAt).toLocaleString('es-PR')}.</Body></>:null}<Body muted>Esta consulta no realiza cobros, no restaura compras de Apple o Google y no cambia tus balances. Las compras y restauración en las tiendas todavía están pendientes de configurar y validar.</Body></Card>;
}
