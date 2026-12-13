import {validDate} from '../money/domain';
export type Destination={pathname:string;params?:Record<string,string>};
export type Obligation={id:string;quotaKey:string;dueDate:string;pendingCents:number;coveredCents?:number;cancelled?:boolean;destination:Destination};
export type Choice={until?:string;notApplicable?:boolean;value?:boolean|string};
export type Finding={id:string;priority:number;dueDate?:string;short:string;privateShort:string;reason:string;explanation:string;used:string[];destination:Destination;action:string;configuration?:boolean;preferenceKey?:string;allowNA?:'noDebts'|'variableIncome'};
export interface WellbeingInput{
 today:string;scope:'personal'|'business';state:'ready'|'loading'|'error';liquidCents:number|null;balanceRecorded:boolean;
 obligations:Obligation[];unknownCommitments:boolean;nextIncome:string|null;incomeVariable:boolean;
 dailyBudget:{limitCents:number;spentCents:number;reservedCents:number;comparable:boolean}|null;
 history:{date:string;cents:number}[];budgetExcess:{id:string;period:string;category:string;spent:number;limit:number}[];
 pendingDebts:{id:string;dueDate:string|null}[];hasDebtHistory:boolean;budgetState:'missing'|'template'|'confirmed';
 incompleteFunds:string[];goals:{id:string;target:number;saved:number;active:boolean;dueDate?:string|null}[];
 recognition?:{current:number;previous:number;complete:boolean};push:'enabled'|'undecided'|'denied'|'disabled'|'unsupported'|'unknown';
 pushDeviceKey?:string;choices:Record<string,Choice>;
}
export interface WellbeingResult{state:'ready'|'pending'|'notApplicable';primary:Finding|null;more:Finding[];calculation:{liquid:number|null;commitments:number;free:number|null;days:number|null;average:number|null;dailyRemaining:number|null;reference:number|null;periodEnd:string;unknown:boolean;payments:Obligation[];notes:string[]}}
export function dayAdd(date:string,days:number){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function dayDistance(a:string,b:string){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);}
const money=(c:number)=>new Intl.NumberFormat('es-PR',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format(c/100);
const lexical=(a:string,b:string)=>a<b?-1:a>b?1:0;
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function evaluateWellbeing(v:WellbeingInput):WellbeingResult{
 const unknown=v.unknownCommitments||v.obligations.some(p=>!p.cancelled&&(!safe(p.pendingCents)||(p.pendingCents>0&&!validDate(p.dueDate))||(p.coveredCents!==undefined&&!safe(p.coveredCents))));
 const future=v.nextIncome&&validDate(v.nextIncome)&&v.nextIncome>v.today&&!v.incomeVariable?v.nextIncome:null;
 const end=future??dayAdd(v.today,7),notes:string[]=[];
 if(!future)notes.push('Sin fecha futura fiable: solo vencidos y próximos siete días; se omite el promedio diario.');
 const alertEnd=dayAdd(v.today,7),loadEnd=end>alertEnd?end:alertEnd;
 const unique=new Map<string,Obligation>();for(const p of v.obligations){if(p.cancelled||!validDate(p.dueDate)||p.dueDate>loadEnd||!safe(p.pendingCents)||(p.coveredCents!==undefined&&!safe(p.coveredCents))||p.pendingCents===0)continue;const old=unique.get(p.quotaKey);if(!old)unique.set(p.quotaKey,{...p});else{const pending=Math.max(old.pendingCents,p.pendingCents),chosen=lexical(p.id,old.id)<0?p:old;unique.set(p.quotaKey,{...chosen,pendingCents:pending,coveredCents:Math.min(pending,Math.max(old.coveredCents??0,p.coveredCents??0))});}}
 const allPayments=[...unique.values()].sort((a,b)=>lexical(a.dueDate,b.dueDate)||lexical(a.id,b.id));
 const payments=allPayments.filter(p=>p.dueDate<=end);
 let commitments=0;for(const p of payments){commitments+=Math.max(0,p.pendingCents-Math.max(0,p.coveredCents??0));if(p.coveredCents)notes.push('Reserva identificada para '+p.id+': se evita descontarla dos veces.');}
 if(future&&payments.some(p=>p.dueDate===future))notes.push('Se incluye el pago del día del ingreso porque se desconoce cuál ocurre primero.');
 const liquid=Number.isSafeInteger(v.liquidCents)&&v.balanceRecorded?v.liquidCents:null;
 const raw=liquid===null?null:liquid-commitments;
 const free=raw!==null&&(raw<0||!unknown)?raw:null;
 const days=future?dayDistance(v.today,future):null;
 const average=free!==null&&!unknown&&days!==null&&days>0?Number(BigInt(Math.max(0,free))/BigInt(days)):null;
 const daily=v.dailyBudget?.comparable&&safe(v.dailyBudget.limitCents)&&safe(v.dailyBudget.spentCents)&&safe(v.dailyBudget.reservedCents)?Math.max(0,v.dailyBudget.limitCents-v.dailyBudget.spentCents-v.dailyBudget.reservedCents):null;
 const reference=free!==null&&!unknown?(average!==null&&daily!==null?Math.max(0,Math.min(average,daily)):average):null;
 if(unknown)notes.push('Hay compromisos o reservas incompletos: no se presenta como libre un saldo positivo ni se calcula un promedio.');
 notes.push('Importes según registros, no balance bancario verificado. Ingresos futuros no cobrados; transferencias internas no son gastos.');
 const calculation={liquid,commitments,free,days,average,dailyRemaining:daily,reference,periodEnd:end,unknown:unknown,payments,notes};
 if(v.scope!=='personal')return {state:'notApplicable',primary:null,more:[],calculation};
 if(v.state!=='ready'||!validDate(v.today)||!Number.isSafeInteger(commitments)||!Number.isSafeInteger(raw??0))return {state:'pending',primary:null,more:[],calculation};
 const all:Finding[]=[];
 const add=(f:Finding)=>all.push(f);
 const routeBudget={pathname:'/funds',params:{kind:'budget',scope:'personal'}};
 if(free!==null&&free<0)add({id:'deficit',priority:1,short:Math.abs(free)<1000000?'Faltan '+money(-free):'Faltan fondos',privateShort:'Revisa compromisos',reason:'Compromisos verificados mayores que el balance líquido',explanation:(commitments>0?'Faltan '+money(-free)+' para cubrir los compromisos incluidos.':'El balance líquido registrado es negativo en '+money(-free)+'. Revisa tus movimientos y pagos.')+' No se moverá dinero.'+(unknown?' Puede haber otros importes pendientes.':''),used:['balance líquido','cuotas pendientes únicas','reservas identificadas'],destination:payments[0]?.destination??routeBudget,action:'Revisar compromisos'});
 if(free!==null&&!unknown&&daily!==null&&daily>free)add({id:'daily-plan',priority:2,short:'Revisa tu plan',privateShort:'Revisa tu plan',reason:'Presupuesto restante de hoy superior al saldo libre comparable',explanation:'El presupuesto restante de hoy es '+money(daily)+' y el saldo libre registrado es '+money(free)+'. La diferencia es '+money(daily-free)+'. Los gastos de hoy se descontaron del presupuesto una sola vez; el saldo ya los refleja.',used:['límite diario del presupuesto guardado','gastos comparables de hoy','reservas del plan','saldo libre'],destination:routeBudget,action:'Abrir presupuesto'});
 if(average!==null&&free!==null&&days!==null&&days>0){const complete=Array.from({length:7},(_,i)=>dayAdd(v.today,-i-1));const sums=complete.map(d=>v.history.filter(h=>h.date===d&&safe(h.cents)));if(sums.every(rows=>rows.length)){const total=sums.flat().reduce((s,h)=>s+h.cents,0);if(total>average*7)add({id:'pace',priority:3,short:'Revisa tu ritmo',privateShort:'Revisa tu ritmo',reason:'Siete días completos con gastos comparables registrados',explanation:'Si mantuvieras el ritmo observado de los últimos siete días, gastarías aproximadamente '+money(Math.ceil(total*days/7))+' antes del ingreso. El promedio orientativo sostenible es '+money(average)+' al día. No es dinero adicional ni una predicción garantizada.',used:['gastos comparables de siete fechas completas','promedio sostenible'],destination:routeBudget,action:'Revisar presupuesto'});}}
 for(const b of v.budgetExcess)if(safe(b.spent)&&safe(b.limit)&&b.spent>b.limit)add({id:'budget:'+b.id,priority:4,short:'Revisa tu presupuesto',privateShort:'Revisa tu presupuesto',reason:'Gasto superior al límite del mismo período y categoría',explanation:b.category+' · '+b.period+': '+money(b.spent)+' registrados frente a '+money(b.limit)+' de límite.',used:['categoría y período idénticos','gastos registrados'],destination:routeBudget,action:'Abrir presupuesto'});
 for(const p of allPayments.filter(p=>p.dueDate<=alertEnd))add({id:'payment:'+p.id,priority:5,dueDate:p.dueDate,short:p.dueDate<v.today?'Pago vencido':p.dueDate===v.today?'Pago hoy':p.dueDate===dayAdd(v.today,1)?'Pago mañana':'Pago próximo',privateShort:p.dueDate<v.today?'Pago vencido':p.dueDate===dayAdd(v.today,1)?'Pago mañana':'Pago próximo',reason:'Cuota pendiente verificada',explanation:'Hay un pago pendiente de '+money(p.pendingCents)+' con vencimiento '+p.dueDate+(p.dueDate>end?' (después del próximo ingreso; no se descontó en este cálculo)':'')+'. Marcarlo pagado requiere registrar o enlazar el pago existente; no lo ejecuta ante el proveedor.',used:['importe pendiente','vencimiento '+p.dueDate],destination:p.destination,action:'Abrir calendario'});
 const visible=(key:string)=>{const p=v.choices[key];return !p?.notApplicable&&(!p?.until||p.until<=v.today);};
 const config:Finding[]=[];
 const c=(key:string,short:string,explanation:string,destination:Destination,allowNA?:Finding['allowNA'])=>{if(visible(key))config.push({id:key,priority:6,short,privateShort:short,explanation,reason:'Configuración confirmada incompleta',used:key.startsWith('debt:')?['deudas activas','cuotas y vencimientos registrados']:[key],destination,action:key.startsWith('debt:')?'Programar pago':'Abrir paso pendiente',configuration:true,preferenceKey:key,allowNA});};
 if(!v.balanceRecorded)c('balance','Añade tu balance','Registra el dinero disponible para poder comparar tus compromisos. Un balance confirmado de cero es válido.',{pathname:'/(tabs)/money',params:{entry:'income'}});
 const pending=[...v.pendingDebts].sort((a,b)=>lexical(a.dueDate??'9999',b.dueDate??'9999')||lexical(a.id,b.id));if(pending.length)c('debt:'+pending[0].id,'Programa tus pagos',(pending.length===1?'Una deuda necesita':'Hay '+pending.length+' deudas que necesitan')+' datos de pago. Completa el importe y el vencimiento para ver el próximo pago en tu calendario.',{pathname:'/(tabs)/my-debts',params:{tab:'calendar',scheduleDebtId:pending[0].id}});
 if(v.budgetState!=='confirmed')c('budget',v.budgetState==='template'?'Personaliza tu plan':'Crea tu presupuesto','Guarda o confirma tus límites en Presupuesto mensual. Mantener los importes sugeridos también es válido.',routeBudget);
 if(!v.hasDebtHistory&&!v.choices.noDebts?.value)c('noDebts','Revisa tus deudas','Si tienes deudas, añádelas para incluir sus pagos en tu plan.',{pathname:'/debts',params:{create:'1'}},'noDebts');
 if(!future&&!v.incomeVariable)c('income','Próximo ingreso','Programa una fecha fiable de ingreso o indica que tus ingresos son variables. No se contará como cobrado.',{pathname:'/debts',params:{tab:'scheduled'}},'variableIncome');
 if(v.incompleteFunds.length)c('fund:'+v.incompleteFunds.slice().sort()[0],'Revisa tus fondos','Hay un fondo incompleto que impide identificar con seguridad el dinero reservado.',{pathname:'/funds',params:{scope:'personal',fundId:v.incompleteFunds.slice().sort()[0]}});
 if(config.length)add(config[0]);
 for(const g of v.goals)if(g.active&&safe(g.target)&&g.target>0&&safe(g.saved)){const percent=Math.min(100,Number(BigInt(g.saved)*100n/BigInt(g.target)));add({id:'goal:'+g.id,priority:7,dueDate:g.dueDate&&validDate(g.dueDate)?g.dueDate:undefined,short:'Meta al '+percent+' %',privateShort:'Revisa tu meta',reason:'Avance registrado de una meta activa',explanation:'La meta tiene '+money(g.saved)+' de '+money(g.target)+' registrados ('+percent+' %).',used:[g.id,'objetivo positivo','aportaciones confirmadas'],destination:{pathname:'/goals',params:{goalId:g.id}},action:'Abrir meta'});}
 const r=v.recognition;if(r?.complete&&safe(r.current)&&safe(r.previous)&&r.current>r.previous)add({id:'recognition',priority:8,short:'Ahorro en progreso',privateShort:'Ahorro en progreso',reason:'Períodos completos comparables',explanation:'El ahorro registrado del período completo supera el del anterior.',used:['dos períodos completos comparables'],destination:{pathname:'/funds',params:{kind:'savings',scope:'personal'}},action:'Revisar ahorros'});
 const pushKey=v.pushDeviceKey?'push:'+v.pushDeviceKey:null;
 if(v.push==='undecided'&&pushKey&&visible(pushKey))add({id:'push',priority:9,short:'Activa recordatorios',privateShort:'Activa recordatorios',reason:'Preferencia opcional de este dispositivo sin decidir',explanation:'Si la función está disponible, puedes recibir avisos de pagos. Solo se solicitará permiso cuando actives la opción en Configuración.',used:['soporte','preferencia de app','permiso','suscripción'],destination:{pathname:'/settings',params:{tab:'notifications'}},action:'Configurar avisos',preferenceKey:pushKey!});
 const tips=['Revisa tus pagos antes de comprometer dinero.','Una transferencia entre tus fondos no crea un gasto.','Conserva comprobantes para revisar tus registros.'];
 add({id:'education',priority:10,short:'Cuida tu plan',privateShort:'Cuida tu plan',reason:'Consejo educativo local',explanation:tips[Math.abs(dayDistance('2020-01-01',v.today))%tips.length],used:['biblioteca local','día local'],destination:{pathname:'/(tabs)/learn'},action:'Abrir Aprende'});
 all.sort((a,b)=>a.priority-b.priority||lexical(a.dueDate??'9999',b.dueDate??'9999')||lexical(a.id,b.id));
 return {state:'ready',primary:all[0],more:all.slice(1),calculation};
}
