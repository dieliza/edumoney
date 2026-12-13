import {useState} from 'react';
import {Linking,Pressable,View} from 'react-native';
import {useTheme} from '../../design/ThemeProvider';
import {Body,ActionButton} from '../../ui/components';
import {goals,goalOf,type Goal} from './creditPlan';

const steps:Record<Goal,string[]>={
  build:[
    'Pregunta en tu banco o cooperativa por una tarjeta sin cuota anual que reporte a las tres agencias de crédito. Si no cualificas, compara las que requieren un depósito en garantía.',
    'Elige un gasto pequeño que ya esté en tu presupuesto. El límite de crédito es dinero prestado. No lo sumes a tus ingresos.',
    'Revisa el estado cada mes y paga a tiempo. No necesitas dejar una deuda de un mes a otro ni pagar intereses para crear historial.'
  ],
  review:[
    'Revisa gratis tus informes de Equifax, Experian y TransUnion. Identifica qué cuenta necesita atención.',
    'Elige arriba lo que encontraste para ver un plan. Evita compañías que prometan borrar atrasos correctos o garantizar una puntuación.'
  ],
  late:[
    'Confirma con el banco cuánto necesitas para ponerte al día. Si no te alcanza, llama cuanto antes y pregunta por un plan de ayuda.',
    'Acuerda una cantidad que puedas sostener sin descuidar lo esencial. Guarda la confirmación y revisa el próximo estado.',
    'Activa una alerta antes del vencimiento. Si automatizas el pago, verifica que haya fondos y que el banco lo reciba.'
  ],
  balances:[
    'Protege tus gastos esenciales y los mínimos de todas las cuentas. Si no puedes cubrirlos, llama al emisor.',
    'Destina el dinero adicional a la tarjeta con mayor tasa de interés para reducir el costo. Evita añadir compras mientras bajas el balance.',
    'Mantener una proporción baja del límite utilizado puede ayudar. El 30 % es una referencia, sin garantía de puntos.'
  ],
  errors:[
    'Compara tus tres informes con los estados y recibos. Anota la cuenta, la fecha y el dato que no coincide.',
    'Disputa el error gratis ante cada agencia que lo muestre y la entidad que lo informó. Adjunta copias de tus pruebas y guarda los acuses.',
    'Verifica la corrección en el próximo informe. Si una cuenta no es tuya y sospechas robo de identidad, usa RobodeIdentidad.gov.'
  ],
  collections:[
    'Pide al cobrador los detalles de la deuda por escrito. Verifica quién es el acreedor, cuánto debes y si la deuda es tuya.',
    'Si hay un error, pide la verificación antes de negociar. Para deudas antiguas, consulta tus derechos antes de reconocerlas o pagar.',
    'Si la deuda es válida, negocia una cantidad sostenible. Obtén el acuerdo por escrito antes de pagar y conserva los recibos.'
  ]
};
const links={
  reports:['Consultar mis informes gratis','https://www.annualcreditreport.com/'],
  errors:['Cómo disputar errores · FTC','https://consumidor.ftc.gov/articulos/como-disputar-los-errores-de-sus-informes-de-credito'],
  fraud:['RobodeIdentidad.gov','https://www.robodeidentidad.gov/'],
  collections:['Negociar con un cobrador · CFPB','https://www.consumerfinance.gov/ask-cfpb/how-do-i-negotiate-a-settlement-with-a-debt-collector-en-1447/'],
  learn:['Guía de crédito · CFPB','https://www.consumerfinance.gov/es/herramientas-del-consumidor/informes-y-puntajes-de-credito/']
};
type Props={hasCard:boolean; initial?:string; back():void; visitCards():void; save(goal:Goal):Promise<void>};
export function CreditLearn({hasCard,initial,back,visitCards,save}:Props){
  const {colors}=useTheme();
  const [goal,setGoal]=useState<Goal|null>(()=>goalOf(initial));
  const [answer,setAnswer]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const [practice,setPractice]=useState(false);
  async function pick(g:Goal){
    if(busy)return;
    setGoal(g);setError('');setBusy(true);
    try{await save(g);}catch{setError('Puedes leer la guía, pero no se guardó tu selección.');}finally{setBusy(false);}
  }
  function option(g:Goal){
    const checked=goal===g||(g==='review'&&goal!==null&&goal!=='build');
    return <Pressable key={g} accessibilityRole="button" accessibilityState={{selected:checked,disabled:busy}} disabled={busy} onPress={()=>void pick(g)}
      style={{flexGrow:1,flexBasis:'45%',justifyContent:'center',alignItems:'center',minHeight:48,padding:10,
      borderRadius:14,borderWidth:checked?2:1,borderColor:checked?colors.primary:colors.line,backgroundColor:checked?colors.mint:colors.surface}}>
      <Body style={{fontWeight:'700',textAlign:'center',color:checked?colors.primary:colors.text}}>{goals[g]}</Body>
    </Pressable>;
  }
  function link(key:keyof typeof links){
    const [name,url]=links[key];
    return <Pressable key={key} accessibilityRole="link" onPress={()=>{setError('');void Linking.openURL(url).catch(()=>setError('No se pudo abrir el enlace. Intenta de nuevo.'));}}
      style={{minHeight:44,justifyContent:'center'}}><Body style={{color:colors.primary,textDecorationLine:'underline',fontWeight:'600'}}>{name}</Body></Pressable>;
  }
  return <View style={{gap:14}}>
    <Pressable accessibilityRole="button" onPress={back} style={{minHeight:44,justifyContent:'center'}}><Body style={{fontWeight:'700',color:colors.primary}}>Volver a Mi bienestar</Body></Pressable>
    <Body style={{fontSize:20,lineHeight:26,fontWeight:'800'}}>¿Qué quieres lograr?</Body>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{option('build')}{option('review')}</View>
    {goal&&goal!=='build'?<>
      <Body style={{fontWeight:'700'}}>¿Qué te preocupa más?</Body>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{option('late')}{option('balances')}{option('errors')}{option('collections')}</View>
    </>:null}
    {goal?<View style={{backgroundColor:colors.surfaceAlt,borderRadius:18,padding:16,gap:14}}>
      <Body style={{fontSize:18,fontWeight:'800'}}>Tu próximo paso</Body>
      {steps[goal].map((line,i)=><View key={i} style={{flexDirection:'row',gap:10}}>
        <Body style={{fontWeight:'800',color:colors.primary}}>{i+1}.</Body>
        <Body style={{flex:1}}>{goal==='build'&&hasCard&&i===0?'Ya registraste una tarjeta. Confirma si reporta a las tres agencias. Puedes empezar con la que tienes.':line}</Body>
      </View>)}
      {goal!=='build'?link('reports'):null}{goal==='errors'?<>{link('errors')}{link('fraud')}</>:goal==='collections'?link('collections'):null}
    </View>:<Body muted>Elige una ruta. Puedes cambiarla en cualquier momento, aunque todavía no tengas una tarjeta.</Body>}
    <Body style={{fontWeight:'800',fontSize:18}}>Corte y vencimiento</Body>
    <Body>En el corte, el banco cierra el ciclo y prepara tu estado de cuenta. Las compras que se registran después normalmente aparecen en el próximo.</Body>
    <Body>El vencimiento es la fecha límite para que el banco reciba al menos el mínimo. Pagar solo el mínimo puede generar intereses.</Body>
    <ActionButton title={practice?'Cerrar práctica':'Pon a prueba lo aprendido'} secondary onPress={()=>{setPractice(!practice);setAnswer('');}}/>
    {practice?<View style={{gap:10,borderRadius:16,padding:14,backgroundColor:colors.mint}}>
      <Body style={{fontWeight:'700'}}>Ejemplo de práctica</Body>
      <Body>El estado cerró el 5 de mayo y vence el 30 de mayo. Tienes período de gracia activo y solo hiciste compras regulares. ¿Cómo evitas intereses sobre esas compras?</Body>
      {['Pagar el mínimo el día 30','Pagar el balance del estado a más tardar el día 30','Esperar al próximo corte'].map((v,i)=>
        <ActionButton key={v} title={v} secondary onPress={()=>setAnswer([
          'El mínimo a tiempo evita el atraso, pero puede quedar un balance que genere intereses.',
          'Correcto. El banco debe recibir el balance del estado a tiempo. Las compras posteriores al corte corresponden al siguiente ciclo.',
          'Para el próximo corte podría haber pasado el vencimiento. Fíjate en la fecha límite de este estado.'
        ][i])}/>)}
      {answer?<View accessibilityRole="alert"><Body style={{fontWeight:'700'}}>{answer}</Body></View>:null}
    </View>:null}
    <Body muted>Los balances, las fechas y el registro de pagos se manejan en Mis deudas.</Body>
    <ActionButton title="Ver tarjetas en Mis deudas" onPress={visitCards}/>
    {link('learn')}
    {error?<View accessibilityRole="alert"><Body>{error}</Body></View>:null}
  </View>;
}
