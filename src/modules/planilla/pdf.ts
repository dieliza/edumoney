import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import { PDFDocument,StandardFonts } from 'pdf-lib';
import type { Closure } from './engine';
import { evaluateClosure } from './engine';
import { fields,SOURCES,VALIDATION,schedules,fieldStateLabels } from './catalog';
import { resolveForm4822025 } from './form482-resolve-2025';
import { appendOfficialCT2025 } from './official-ct-2025';
import type { WorkCreditInput } from './year-rules';
import { decimal } from '../tax/domain';
import { appendOfficialForm482Draft, HACIENDA_CT_2025_URL, markDraftPages } from './official-drafts';
const safe=(s:string)=>s.replace(/[\u2010-\u2015]/g,'-').replace(/[^\x20-\x7e\u00a0-\u00ff\n]/g,'?');
/** Plantilla informativa y guía de cálculos, con estados explícitos; no es una planilla radicada. */
export async function buildClosurePDF(c:Closure,result:ReturnType<typeof evaluateClosure>,template?:Uint8Array,ctTemplate?:Uint8Array,businessTemplate?:Uint8Array,creditInput?:WorkCreditInput){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
 const transferNotes = template ? await appendOfficialForm482Draft(pdf,c,result,template,font,businessTemplate) : [];
 const draft = template ? resolveForm4822025(c) : null;
 const incompatibleCT = creditInput && (c.draft482?.individualResident || c.answers.individual === 'yes')
  && creditInput.filingStatus !== 'individual';
 const ct = template && ctTemplate ? await appendOfficialCT2025(pdf,c.year,ctTemplate,font,incompatibleCT ? undefined : creditInput,c.components?.['27C']) : undefined;
 let page=pdf.addPage([612,792]),y=748;
 function line(text:string,strong=false){const f=strong?bold:font;for(const paragraph of safe(text).split('\n')){let row='';for(const word of paragraph.split(' ')){if(f.widthOfTextAtSize(row+word+' ',10)>520){write(row);row='';}row+=word+' ';}write(row);}function write(row:string){if(y<55){page=pdf.addPage([612,792]);y=748;}page.drawText(row,{x:44,y,size:10,font:f});y-=15;}}
 line('Borrador de EduMoney - no radicado',true);line(result.mode==='laboratory'?'LABORATORIO - DATOS FICTICIOS. NO USAR PARA RENDIR.':'BORRADOR CON CALCULOS AUTOMATICOS Y CAMPOS PENDIENTES.',true);line(`Año: ${c.year}. Catálogo: ${result.catalogVersion??'Pendiente'}.`);
 if(draft){
  line('Formulario 482 oficial 2025: borrador para revisión. El PDF no radica ni certifica la planilla.',true);
  for(const note of transferNotes)line(note);

  line(`Saldo del borrador: ${draft.balance===null?'pendiente':`${draft.balance.type==='payment'?'pago':draft.balance.type==='overpayment'?'sobrepago':'cero'} USD ${draft.balance.dollars}`}.`,true);
  if(draft.pending.length)line('Confirma antes de radicar: ' + draft.pending.map(item => item.line === 'scope' ? 'alcance' : item.line === 'grossFor17' ? 'base de la línea 17' : 'línea '+item.line).join(', ') + '.');
  line('Los campos no verificados permanecen en blanco. No hay envío a SURI. La firma, la cuenta bancaria y otros campos personales deben completarse fuera de EduMoney.');
  line(`Fuente: ${SOURCES.instructions.url}`);
 }else{
 line(template?'Formulario 482 informativo: traslados parciales; los campos no validados permanecen en blanco.':'Resumen de revisión: no incluye una plantilla oficial.');
 for(const note of transferNotes)line(note);
 line('La revisión puede registrarla el usuario; no se exige un CPA para calcular. Los créditos, anejos y redondeos pendientes se identifican expresamente. No existe certificación de Hacienda ni envío a SURI.');
 if(c.year===2026){
 line(result.catalogVersion==='PR-2026-reviewed-case.1'?'Revisión contributiva de Puerto Rico 2026: estimación con los ingresos, deducciones, créditos y pagos revisados. No es un Formulario 482 oficial ni una planilla radicada.':'Estimación salarial 2026 antes de créditos; no es un Formulario 482 ni un saldo final.',true);
 if(result.finalAmountCents!==null)line(`Saldo estimado revisado: ${result.balanceType==='refund'?'sobrepago':result.balanceType==='payment'?'pago':'cero'} USD ${decimal(Math.abs(result.finalAmountCents))}.`,true);
 else if(c.review2026?.married?.mode==='separate'&&result.calculationAvailable&&c.review2026.marriedSettlement)line('Los saldos de cada cónyuge se presentan por separado; no se compensan ni se suman como una sola planilla.',true);
 for(const field of result.fields){line(field.label,true);line(`Estado: ${fieldStateLabels[field.state]}. USD: ${decimal(field.valueCents)}. ${field.reason}`);}
 for(const item of [...result.missing,...result.excluded,...result.validationPending])line(item);
 line(`Fuente: ${PR_2026_CANDIDATE.code.url}`);
 }else{
 for(const field of result.fields){const metadata=fields.find(f=>f.id===field.id)!;line(`${metadata.section}, línea ${field.id}: ${field.label}`,true);line(`Estado: ${fieldStateLabels[field.state]}. Valor en USD: ${field.state==='not_applicable'?'No aplica':decimal(field.valueCents)}. ${field.reason}`);line(`Referencia: ${metadata.reference}. Fórmula: ${metadata.formula}.`);line(`Evidencias: ${field.sourceIds.join(', ')||'Pendientes'}.`);}
 line(`Revisión registrada: ${result.userReview.confirmed?'Sí':'Pendiente'}. Revisor: ${result.userReview.name||'Sin indicar'}. ${result.userReview.notes}`);line(result.finalAmountCents===null?'Saldo pendiente: faltan componentes por introducir.':`Saldo calculado con los componentes declarados: ${result.balanceType==='refund'?'sobrepago':result.balanceType==='payment'?'pago':'cero'} USD ${decimal(Math.abs(result.finalAmountCents))}.`,true);line('Datos pendientes y situaciones fuera de alcance',true);for(const pending of [...result.missing,...result.excluded,...result.validationPending])line(pending);line('Anejos y límites',true);for(const schedule of schedules)line(`${schedule.id}: ${schedule.status}. ${schedule.reason}`);line(`Notas de cierre: ${c.notes||'Sin notas'}`);line(`Fuentes del catálogo ${VALIDATION.catalogVersion}`,true);for(const source of Object.values(SOURCES))line(`${source.year}, ${source.revision}: ${source.url}`);
 }
 }
 if(ct){
   line('Anejo CT informativo: no modifica la línea 27C del Formulario 482.',true);
   if(incompatibleCT)line('La condición de radicación del estimador CT no coincide con la del borrador individual.');
   for(const note of ct.omitted)line(note);
   line(`Fuente: ${HACIENDA_CT_2025_URL}`);
 }
 markDraftPages(pdf,bold,result.mode==='laboratory');
 pdf.setTitle('Borrador de EduMoney — no radicado');pdf.setAuthor('EduMoney');return pdf.save();
}
