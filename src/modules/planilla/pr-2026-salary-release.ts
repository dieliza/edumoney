import type {Closure,PlanField} from './engine';
import {simulatePrCoreCandidate} from './pr-core-candidate';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';

/** Owner authorized this bounded estimate on 2026-12-03. No final 482 mapping,
 * withholding settlement, credits, IRA eligibility or business-loss activation.
 */
export const PR_2026_SALARY_RELEASE={id:'PR-2026-salary-estimate.1',enabled:true,approvedOn:'2026-12-03',scope:'ordinary-individual-salary-before-credits',filingReady:false} as const;
export function evaluatePr2026Salary(c:Closure,mode:'review'|'laboratory',questions:readonly (readonly [keyof Closure['answers'],string])[]){
 const missing:string[]=[],excluded:string[]=[];
 const scope=questions.filter(([id])=>id!=='boxesVerified'&&id!=='allDocuments');
 for(const [id,label] of scope){if(c.answers[id]==='unknown')missing.push(label);else if(c.answers[id]!=='yes')excluded.push(label);}
 if(c.year!==2026)excluded.push('Esta estimación corresponde únicamente a 2026.');
 if(c.salaryCents===null)missing.push('Confirma el salario bruto tributable de todos los comprobantes.');
 if(c.answers.boxesVerified!=='yes')missing.push('Confirma los importes de los comprobantes.');
 if(c.answers.allDocuments!=='yes'||!c.sourceIds.length)missing.push('Revisa y selecciona los comprobantes del año.');
 const available=!missing.length&&!excluded.length;
 const exemption=PR_2026_CANDIDATE.exemptions.individualCents;
 const net=c.salaryCents===null?null:Math.max(0,c.salaryCents-exemption);
 const core=available?simulatePrCoreCandidate({year:2026,method:'regular',fullYearPrResident:true,scopeReviewed:true,taxableNet:{cents:net!,verified:true},grossForReduction:{cents:c.salaryCents!,verified:true},personalAndDependentExemptions:{cents:exemption,verified:true},onlySalaryOrQualifyingPension:true,alternativeNet:null,regularForeignCredit:{cents:0,verified:true},alternativeForeignCredit:null}):null;
 const fields:PlanField[]=[];
 const add=(id:string,label:string,valueCents:number|null,reason:string)=>fields.push({id,label,valueCents,state:valueCents===null?'pending':'calculated',reason,sourceIds:[...c.sourceIds]});
 add('salary','Salario bruto tributable',c.salaryCents,'Importe transcrito de los comprobantes seleccionados.');
 add('withholding','Retención registrada',c.withheldCents,'Dato informativo; no se descuenta otra vez de los ingresos ni se usa como saldo final.');
 add('personal-exemption','Exención personal individual',available?exemption:null,'Sección 1033.18; solo para el alcance individual confirmado.');
 add('taxable-net','Ingreso neto sujeto a contribución',available?net:null,'Salario menos exención personal, limitado a cero.');
 for(const [id,label] of [['regularTable','Contribución según tabla'],['gradual','Ajuste gradual'],['regularAfterReduction','Contribución regular estimada antes de créditos']] as const){
  const v=core?.exact[id];
  const integer=v?.denominator==='1';
  const reason=v&&!integer?`Resultado exacto: ${v.numerator}/${v.denominator} centavos. Pendiente de redondeo oficial; no se muestra como un importe final.`:'Cálculo de Puerto Rico 2026, sin trasladar renglones de la planilla 2025.';
  add(id,label,integer?Number(v.numerator):null,reason);
  if(v&&!integer)missing.push(reason);
 }
 return {year:c.year,catalogVersion:PR_2026_SALARY_RELEASE.id,autonomousEnabled:true as const,calculationAvailable:available&&core?.status==='candidate-computed',userReview:c.review??{name:'',confirmed:false,notes:''},mode,fields,missing,excluded,
  validationPending:['Estimación limitada a salarios ordinarios individuales; no incluye créditos, anejos especiales ni liquidación final.','Formulario y redondeo oficiales de 2026 pendientes de comprobación.'],finalAmountCents:null as number|null,balanceType:null as 'payment'|'refund'|'zero'|null,notice:'Estimación de EduMoney 2026 — no radicada'};
}
