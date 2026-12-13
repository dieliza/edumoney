import {useEffect,useRef,useState} from 'react';
import {AppState,Pressable,TextInput,View} from 'react-native';
import {useTheme} from '../../design/ThemeProvider';
import {ActionButton,Body,Card} from '../../ui/components';
import {formatMoney,inputAmount,localToday} from '../money/domain';
import type {MoneyStore} from '../money/store';
import type {Debt,DebtSnapshot} from '../debts/types';
import {readChoices,saveChoice} from '../wellbeing/preferences';
import {onDataCommitted} from '../../storage/changeEvents';
import {amount,analyzeCards,dateLabel,keyFor,serialize,simulate,type Analysis,type ChoiceMap,type Grace} from './creditPlan';

interface Props {
  data:DebtSnapshot; ledger:MoneyStore; back():void; edit(d?:Debt):void;
  payment(d:Debt):void; calendar(d:Debt):void; refresh():Promise<unknown>;
}
function Dollars({label,value,change}:{label:string;value:string;change(s:string):void}){
  const {colors}=useTheme();
  return <View style={{gap:5}}>
    <Body style={{fontWeight:'600'}}>{label}</Body>
    <TextInput accessibilityLabel={label} keyboardType="decimal-pad" maxLength={15}
      placeholder="0.00" placeholderTextColor={colors.muted} value={value} onChangeText={change}
      style={{fontSize:18,minHeight:48,padding:12,borderWidth:1,borderColor:colors.muted,color:colors.text,backgroundColor:colors.surface,borderRadius:12}}/>
  </View>;
}
function ConfirmStatement({c,today,save,close}:{c:Analysis;today:string;save(value:string):Promise<void>;close():void}){
  const {colors}=useTheme();
  const [limit,setLimit]=useState(c.limit===null?'':inputAmount(c.limit));
  const [total,setTotal]=useState(c.total===null?'':inputAmount(c.total));
  const [grace,setGrace]=useState<Grace>(c.grace),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function confirm(){
    if(busy)return;
    setError('');let json:string;
    try{json=serialize(c.d,today,{limit:amount(limit),total:c.valid?amount(total):null,grace:c.valid?grace:'unknown'});}
    catch(e){setError(e instanceof Error?e.message:'Revisa los datos.');return;}
    setBusy(true);
    try{await save(json);close();}catch{setError('No se guardaron los datos. Revisa tu conexión e inténtalo nuevamente.');setBusy(false);}
  }
  return <View style={{gap:12,padding:14,borderRadius:16,backgroundColor:colors.surfaceAlt}}>
    <Body style={{fontWeight:'800'}}>Datos del estado de cuenta</Body>
    <Body muted>Deja vacío lo que desconozcas. El límite no aumenta tu balance disponible. No escribas el número de tarjeta ni el código de seguridad.</Body>
    <Dollars label="Límite de crédito (USD)" value={limit} change={setLimit}/>
    {c.valid?<><Dollars label="Balance al corte (USD)" value={total} change={setTotal}/>
      <Body muted>Copia el balance original del estado, antes de los pagos de este ciclo. Las compras posteriores al corte se quedan fuera de este total.</Body>
      <Body style={{fontWeight:'700'}}>¿Confirmaste que tienes período de gracia activo para compras?</Body>
      <View style={{flexDirection:'row',gap:6,flexWrap:'wrap'}}>{(['yes','no','unknown'] as const).map(k=>
        <Pressable key={k} accessibilityRole="radio" accessibilityState={{checked:k===grace}} onPress={()=>setGrace(k)}
          style={{minHeight:44,flexGrow:1,alignItems:'center',justifyContent:'center',borderWidth:k===grace?2:1,borderColor:k===grace?colors.primary:colors.line,backgroundColor:k===grace?colors.mint:colors.surface,padding:9,borderRadius:14}}>
          <Body style={{fontWeight:'700'}}>{k==='yes'?'Sí':k==='no'?'No':'No sé'}</Body></Pressable>)}</View>
    </>:<Body>Para indicar el balance al corte, actualiza las dos fechas del mismo estado en la ficha de la tarjeta.</Body>}
    {error?<View accessibilityRole="alert"><Body>{error}</Body></View>:null}
    {!busy?<><ActionButton title="Guardar datos del estado" onPress={()=>void confirm()}/><ActionButton title="Cancelar" secondary onPress={close}/></>:<Body>Guardando…</Body>}
  </View>;
}
function Practice({c}:{c:Analysis}){
  const [draft,setDraft]=useState('');
  let result=null,invalid=false;
  try{const p=amount(draft);if(p!==null)result=simulate(c,p);}catch{invalid=true;}
  return <View style={{gap:8}}>
    <Dollars label="¿Cuánto podrías abonar? (USD)" value={draft} change={setDraft}/>
    <Body muted>Simulación. No mueve dinero ni registra un pago.</Body>
    {invalid?<Body>Revisa el importe. Usa hasta dos decimales.</Body>:null}
    {result?<View accessibilityLiveRegion="polite" style={{gap:6}}>
      {result.minimum!==null?<Body>{result.minimum>0?'Te faltarían '+formatMoney(result.minimum)+' para el mínimo. Si no te alcanza, llama hoy al emisor.':'Cubrirías el mínimo de este estado.'}</Body>:null}
      {result.statement!==null?<Body>Quedaría por cubrir del estado {formatMoney(result.statement)}.</Body>:null}
    </View>:null}
  </View>;
}
function Statement({c,hidden,today,save,actions}:{c:Analysis;hidden:boolean;today:string;save(value:string):Promise<void>;actions:Props}){
  const {colors}=useTheme();
  const [mode,setMode]=useState<'edit'|'try'|null>(null);
  const money=(n:number|null)=>hidden?'Oculto':n===null?'Sin confirmar':formatMoney(n);
  const late=c.days!==null&&c.days<0;
  const paymentKnown=c.minimum!==null||c.pending!==null;
  const usage=c.usage!==null?Math.round(c.usage*10)/10:null;
  return <View style={{gap:15}}>
    <View style={{padding:16,gap:12,borderRadius:18,backgroundColor:c.urgent?colors.warning:colors.mint}}>
      <Body style={{color:c.urgent?colors.warningText:colors.primary,fontSize:19,fontWeight:'800',lineHeight:26}}>{c.label}</Body>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
        <View style={{flexBasis:126,flexGrow:1,gap:4}}><Body style={{fontWeight:'600'}}>Corte</Body><Body style={{fontWeight:'800',fontSize:18}}>{dateLabel(c.cut)}</Body><Body>Se cierra el ciclo.</Body></View>
        <View style={{flexBasis:126,flexGrow:1,gap:4}}><Body style={{fontWeight:'600'}}>Vencimiento</Body><Body style={{fontWeight:'800',fontSize:18}}>{dateLabel(c.due)}</Body><Body>Debe llegar el pago.</Body></View>
      </View>
    </View>
    {!c.valid?<Body>{c.cut&&c.due?'Revisa estas fechas. El corte del último estado debe haber pasado o ser hoy y ser anterior al vencimiento.':'Copia ambas fechas del mismo estado. EduMoney no calcula el vencimiento a partir del corte.'}</Body>:null}
    {c.check?<Body>Los registros podrían corresponder a pagos distintos. Verifica el balance, las facturas y los abonos del ciclo antes de pagar.</Body>:<>
      <View style={{gap:5}}>
        <Body style={{fontWeight:'700'}}>Mínimo pendiente</Body><Body style={{fontSize:23,lineHeight:30,fontWeight:'800'}}>{money(c.minimum)}</Body>
        <Body muted>{!c.due?'Confirma primero la fecha de vencimiento con tu banco.':late?'La fecha ya pasó. Consulta el importe vigente con tu banco antes de pagar.':c.minimum===null?'Confirma el mínimo en el estado. El campo vacío no significa cero.':c.minimum===0?'Según tus registros, no falta mínimo. Comprueba si queda balance del estado.':'Para evitar atrasos, verifica que el banco reciba al menos el mínimo antes de la hora límite. Podrían quedar intereses.'}</Body>
      </View>
      <View style={{gap:5}}>
        <Body style={{fontWeight:'700'}}>Balance pendiente del estado</Body><Body style={{fontSize:23,lineHeight:30,fontWeight:'800'}}>{money(c.pending)}</Body>
        {c.total!==null?<Body muted>Al corte {money(c.total)} · Abonos asignados {money(c.paid)}. El mínimo está incluido.</Body>:<Body muted>Usa el balance al corte que aparece en el estado. El balance actual puede incluir compras más recientes.</Body>}
        {c.pending===0?<Body>Verifica en el banco si hay cargos o intereses pendientes antes del próximo corte.</Body>:null}
        <Body>{c.grace==='yes'&&!late?'Con período de gracia activo, pagar el total del estado a tiempo puede evitar intereses sobre compras regulares.':'Consulta con el banco cuánto pagar para evitar intereses. Si arrastras un balance o no hay período de gracia, pueden acumularse aunque cubras el mínimo.'} Los adelantos de efectivo suelen generar intereses desde el primer día.</Body>
      </View>
    </>}
    <View style={{gap:8,borderTopWidth:1,borderColor:colors.line,paddingTop:14}}>
      <Body style={{fontWeight:'800'}}>Uso de esta tarjeta</Body>
      <Body>Balance registrado {money(c.d.balanceCents)} · Límite {money(c.limit)}</Body>
      {!hidden&&usage!==null?<><View style={{height:9,borderRadius:5,backgroundColor:colors.progressTrack,overflow:'hidden'}}>
        <View style={{height:9,borderRadius:5,width:(Math.min(100,usage)+'%') as `${number}%`,backgroundColor:colors.primary}}/>
      </View><Body>{usage.toLocaleString('es-PR')} % en uso. {usage>30?'Si puedes, reduce el balance poco a poco sin descuidar los gastos esenciales.':'Mantén bajo el balance que utilizas.'}</Body>
      <Body muted>Este porcentaje usa el balance actual. El banco podría reportar un balance distinto.</Body></>:null}
    </View>
    <Body muted>Usamos tus registros. Confirma los pagos con el banco y actualiza las fechas al recibir cada nuevo estado.</Body>
    {mode==='edit'&&!hidden?<ConfirmStatement c={c} today={today} save={save} close={()=>setMode(null)}/>:<>
      <ActionButton title={c.valid?'Actualizar tarjeta y fechas':'Completar fechas y mínimo'} onPress={()=>actions.edit(c.d)}/>
      {!hidden?<ActionButton title={c.valid?'Límite y balance al corte':'Añadir o editar límite'} secondary onPress={()=>setMode('edit')}/>:null}
      {paymentKnown&&!hidden&&!late&&c.valid&&((c.minimum??0)>0||(c.pending??0)>0)?<>
        <ActionButton title={mode==='try'?'Cerrar simulación':'Simular un abono'} secondary onPress={()=>setMode(mode==='try'?null:'try')}/>
        {mode==='try'?<Practice c={c}/>:null}
      </>:null}
      {c.d.balanceCents>0?<ActionButton title="Ya pagué · Registrar pago" secondary onPress={()=>actions.payment(c.d)}/>:null}
      {c.due&&c.d.balanceCents>0&&(c.minimum??0)>0?<ActionButton title="Ver vencimiento en el calendario" secondary onPress={()=>actions.calendar(c.d)}/>:null}
    </>}
  </View>;
}
export function CardCycles(props:Props){
  const {ledger,data,refresh}=props;
  const {colors}=useTheme();
  const [prefs,setPrefs]=useState<ChoiceMap|null>(null),[chosen,setChosen]=useState(''),[message,setMessage]=useState('');
  const [today,setToday]=useState(localToday),[show,setShow]=useState(false);
  const ticket=useRef(0);
  useEffect(()=>{
    let live=true;
    const read=async()=>{const current=++ticket.current;
      try{const v=await readChoices(ledger,'personal');if(live&&ticket.current===current){setPrefs(v);setMessage('');}}
      catch{if(live){setPrefs(null);setMessage('No se pudieron leer tus preferencias. Vuelve a abrir Tarjetas.');}}
    };
    const update=()=>{setToday(localToday());void read();void refresh().catch(()=>{if(live)setMessage('Reabre Tarjetas para actualizar los pagos.');});};
    void read();
    const off=onDataCommitted(update);
    const timer=setInterval(()=>setToday(localToday()),30000);
    const sub=AppState.addEventListener('change',s=>{if(s==='active')update();});
    return ()=>{live=false;off();sub.remove();clearInterval(timer);};
  },[ledger,refresh]);
  const cards=analyzeCards(data,today,prefs??{});
  const c=cards.find(v=>v.d.id===chosen)??cards[0];
  const hidden=prefs?.hideAmounts?.value===true&&!show;
  async function save(value:string){
    const key=keyFor(c.d);
    await saveChoice(ledger,'personal',key,{value});
    setPrefs(p=>({...p,[key]:{value}}));
  }
  return <Card row>
    <View style={{gap:15,width:"100%",minWidth:0,flexShrink:1}}>
      <Body style={{fontWeight:'800',fontSize:21,lineHeight:28}}>Corte y pago de tarjetas</Body>
      {message?<View accessibilityRole="alert"><Body>{message}</Body></View>:null}
      {!prefs?(!message?<Body>Cargando tus tarjetas…</Body>:null):!c?<>
        <Body>Registra tu tarjeta una sola vez en Mis deudas. Si no debes nada, puedes indicar cero. El límite no es ingreso.</Body>
        <Body muted>Busca en el mismo estado el corte, el vencimiento y el pago mínimo. Luego podrás añadir el balance al corte y probar distintos abonos.</Body>
      </>:<>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
          {cards.map((v,i)=><Pressable key={v.d.id} accessibilityRole="button" accessibilityState={{selected:v===c}} onPress={()=>setChosen(v.d.id)}
            style={{flexGrow:1,flexShrink:1,minHeight:48,justifyContent:'center',padding:11,borderRadius:14,borderWidth:v===c?2:1,borderColor:v===c?colors.primary:colors.line,backgroundColor:v===c?colors.mint:colors.surface}}>
            <Body style={{fontWeight:'700'}}>{hidden?'Tarjeta '+(i+1):v.d.name}</Body>{cards.length>1?<Body muted>{v.label}</Body>:null}
          </Pressable>)}
        </View>
        {prefs.hideAmounts?.value===true?<ActionButton title={hidden?'Mostrar importes aquí':'Ocultar importes'} secondary onPress={()=>setShow(!show)}/>:null}
        <Statement key={JSON.stringify([c.d.id,c.d.closingDate,c.d.dueDate,c.d.version])} c={c} today={today} hidden={hidden} save={save} actions={props}/>
      </>}
      {prefs?<ActionButton title="Añadir tarjeta" secondary={!!c} onPress={()=>props.edit()}/>:null}
      <ActionButton title="Volver a Mis deudas" secondary onPress={props.back}/>
    </View>
  </Card>;
}
