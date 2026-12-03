import type {TaxSnapshot} from '../tax/types';
import type {PerfilContributivo,RespuestaContributiva} from './annual-guided';

export const PR_2026_DOSSIER_VERSION='PR-2026-dossier.1';
export type DossierItem={id:string;title:string;state:'documentado-por-revisar'|'por-completar'|'si-aplica';needed:string};
/** User-facing evidence checklist only. Does not import candidate numerical rules or infer eligibility.
 * No personal identifiers, free-text notes, family dates or bank references are exported here.
 */
export function buildPr2026Dossier(source:TaxSnapshot,profiles:PerfilContributivo[],answers:RespuestaContributiva[]){
 if(source.year!==2026)throw Error('El expediente debe corresponder a 2026.');
 const reviewed=source.statements.filter(s=>s.year===2026&&['received','corrected'].includes(s.status)&&!source.statements.some(n=>n.year===2026&&['received','corrected'].includes(n.status)&&n.supersedesId===s.id));
 const state: DossierItem['state']=reviewed.length?'documentado-por-revisar':'por-completar';
 const items:DossierItem[]=[{id:'income-evidence',title:'Comprobantes e informativas',state,needed:'Concilia los comprobantes de salario, pensión o servicios con el libro. El depósito neto no sustituye el ingreso bruto ni confirma la retención.'}];
 if(profiles.some(p=>p!=='asalariado'))items.push({id:'business-evidence',title:'Actividad comercial',state:'por-completar',needed:'Reúne inventario inicial y final, costo de mercancía, registro de activos y depreciación, y evidencia de pérdidas anteriores. Separa cada negocio y los gastos personales.'});
 const deductions=answers.find(a=>a.clave==='deducciones')?.valor;
 if(deductions!==false)items.push({id:'deduction-evidence',title:'Deducciones, si aplican',state:deductions===true?'por-completar':'si-aplica',needed:'Conserva certificaciones de intereses de vivienda y préstamos estudiantiles, recibos de donativos y gastos médicos, y certificados de aportaciones IRA o educativas. Revisa aportaciones ya descontadas del salario y los límites compartidos.'});
 items.push({id:'special-evidence',title:'Situaciones especiales, si aplican',state:'si-aplica',needed:'Pensiones con recobro de costo, ingreso o impuestos extranjeros, siniestros, cambios de residencia y beneficios especiales necesitan evidencia y revisión propia; no se tratan automáticamente como cero.'});
 return {version:PR_2026_DOSSIER_VERSION,year:2026,items,
  officialStatus:'La liquidación, los formularios y los anejos finales de 2026 siguen pendientes de verificación. Completar este expediente no equivale a tener una planilla lista para radicar.',
  nextStep:'Guarda las respuestas, revisa los pendientes y descarga el resumen anual y el de retenciones para tu contable.',
  filingReady:false as const,productionCalculation:false as const};
}
