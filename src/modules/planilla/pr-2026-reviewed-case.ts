import {reconcileAnnualIraCertificates2026,type AnnualIraCertificate2026} from './pr-2026-ira-certificates';
import {UserInputError} from '../../core/errors';
import type {TaxSnapshot} from '../tax/types';
import type {Closure,PlanField} from './engine';
import {preparePr2026ControlledCase} from './pr-2026-preparation';
import {preparePr2026MarriedCase,type Married2026Facts} from './pr-2026-married';
import {settlePr2026ControlledCase} from './pr-2026-credits-payments';
import {settlePr2026MarriedCase} from './pr-2026-married-settlement';
import type {ExactCents} from './pr-core-candidate';
import {preparePr2026IraCompensation,type IraCompensationReview} from './pr-2026-ira-compensation';
type SettlementReview=Parameters<typeof settlePr2026ControlledCase>[1];
type VersionedSettlementReview=Omit<SettlementReview,'credits'|'payments'>&{credits:(SettlementReview['credits'][number]&{documentVersion:number})[];payments:(SettlementReview['payments'][number]&{documentVersion:number})[]};

/** Tax-review facts only: source records and deduction answers come from the current
 * user's existing stores. No duplicate ledger, raw source snapshot, SSN or bank data.
 */
export type ReviewedCase2026={schemaVersion:1;enabled?:boolean;
 iraCompensationReview?:IraCompensationReview;
 annualIraCertificates?:AnnualIraCertificate2026[];
 working:Omit<Parameters<typeof preparePr2026ControlledCase>[0],'source'|'answers'>;
 married?:Married2026Facts;
 settlement?:VersionedSettlementReview;
 marriedSettlement?:Parameters<typeof settlePr2026MarriedCase>[2];
};
export function validateReviewedCase2026(value:ReviewedCase2026,year:number){
 const fail=()=>{throw new UserInputError('Revisa los datos del cálculo de Puerto Rico 2026.');};
 if(year!==2026||!value||value.schemaVersion!==1||!value.working||!Array.isArray(value.working.assignments)||!value.working.facts||!value.working.deductions||'source' in value.working||'answers' in value.working||value.married&&value.settlement||!value.married&&value.marriedSettlement)fail();
 const seen=new Set<object>();let count=0;
 const visit=(v:unknown,depth:number)=>{
  if(++count>20000||depth>24)fail();
  if(v===null||v===undefined||typeof v==='boolean')return;
  if(typeof v==='number'){if(!Number.isSafeInteger(v))fail();return;}
  if(typeof v==='string'){if(v.length>2000)fail();return;}
  if(typeof v!=='object')return fail();
  if(seen.has(v))return fail();seen.add(v);
  if(Array.isArray(v)){if(v.length>2000)fail();for(const item of v)visit(item,depth+1);}
  else{if(Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)fail();for(const [key,item]of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(key))fail();visit(item,depth+1);}}
  seen.delete(v);
 };
 visit(value,0);
}
const explanation=(key:string)=>key.includes('stale')?'El expediente cambió: vuelve a revisar y guardar los datos.':key.includes('withholding')?'Concilia las retenciones con los comprobantes y su titular.':key.includes('IRA')?'Revisa titularidad, aportaciones y remuneración elegible de IRA.':key.includes('loss')?'Revisa la modalidad y el tratamiento de las pérdidas de negocios.':key.includes('pension')?'Revisa los participantes y los comprobantes de pensión.':key.includes('rounding')?'El resultado requiere una regla oficial de redondeo todavía no verificada.':key.includes('mortgage')?'Revisa los datos y documentos de la hipoteca.':key.includes('evidence')||key.includes('document')?'Revisa los documentos y sus versiones vigentes.':key.includes('scope')||key.includes('special')?'El caso contiene datos de alcance especial pendientes de revisión.':'Revisa los ingresos, deducciones y datos pendientes del cuestionario.';
export function evaluateReviewedCase2026(c:Closure,mode:'review'|'laboratory',context?:{source:TaxSnapshot;fingerprint:string}){
 const fields:PlanField[]=[],technicalPending:string[]=[];
 const base={year:c.year,catalogVersion:'PR-2026-reviewed-case.1',autonomousEnabled:true as const,calculationAvailable:false,userReview:c.review??{name:'',confirmed:false,notes:''},mode,fields,missing:[] as string[],excluded:[] as string[],validationPending:['Cálculo de revisión, no es una planilla radicada. Formulario y redondeo oficiales de 2026 pendientes.'],finalAmountCents:null as number|null,balanceType:null as 'payment'|'refund'|'zero'|null,notice:'Revisión contributiva de EduMoney 2026 — no radicada'};
 if(!context||context.source.year!==2026||context.fingerprint!==JSON.stringify(context.source))return {...base,missing:['El expediente cambió o no está disponible: revisa y guarda la entrevista.']};
 try{
  const facts=c.review2026!;validateReviewedCase2026(facts,c.year);
  const ira=context.source.ira;
  const claimed=facts.working.deductions.ira.contributions.filter(c=>c.year===2026&&c.kind!=='opening-balance');
  if(ira?.problems.length)return {...base,missing:['Hay aportaciones IRA que debes conciliar con sus transferencias registradas.']};
  if(ira?.withdrawals.length)return {...base,missing:['Los retiros IRA requieren revisar su tratamiento contributivo antes de completar este cálculo.']};
  if(claimed.length&&!ira)return {...base,missing:['Abre el expediente actualizado para comprobar las aportaciones IRA registradas.']};
  const certificates=facts.annualIraCertificates?.length?reconcileAnnualIraCertificates2026(context.source,facts.annualIraCertificates):null;
  if(certificates?.pending.length)return {...base,missing:['Revisa la certificación anual IRA y su conciliación con las aportaciones registradas.']};
  const seenCertificateClaims=new Set<string>();
  for(const c of claimed){const certified=certificates?.contributions.find(r=>r.id===c.id);if(certified){if(seenCertificateClaims.has(c.id)||c.cents!==certified.cents||c.taxpayerId!==certified.taxpayerId||c.accountType!==certified.accountType)return {...base,missing:['La aportación IRA no coincide con su certificación anual.']};seenCertificateClaims.add(c.id);continue;}const matches=ira?.contributions.filter(r=>r.id===c.id&&!r.reversed)??[];const account=ira?.accounts.find(a=>a.id===matches[0]?.accountId);if(c.kind!=='contribution'||certificates?.replacedAccountIds.includes(matches[0]?.accountId??'')||matches.length!==1||c.cents!==matches[0].amountCents||c.accountType!==account?.type)return {...base,missing:['Una aportación IRA cambió, fue revertida o no coincide con el importe registrado. Revisa y vuelve a guardar.']};}
  const working={...facts.working,source:context.source,answers:c.guided?.respuestas};
  const add=(id:string,label:string,value:ExactCents|null|undefined)=>{
   const integer=value?.denominator==='1',reason=value&&!integer?`Resultado exacto: ${value.numerator}/${value.denominator} centavos; pendiente de redondeo oficial.`:'Resultado con los datos revisados del expediente actual.';
   fields.push({id,label,state:integer?'calculated':'pending',valueCents:integer?Number(value.numerator):null,reason,sourceIds:[...c.sourceIds]});
   if(value&&!integer)technicalPending.push('official-rounding-required');
  };
  if(facts.married){
   const prepared=preparePr2026MarriedCase(working,facts.married);technicalPending.push(...prepared.pending);
   for(const column of prepared.columns){const name=column.filerId===facts.married.filers[0]?'Contribuyente':'Cónyuge';add(column.filerId+'-net',name+' · ingreso neto',column.taxableNet);add(column.filerId+'-tax',name+' · contribución antes de otros créditos',column.core?.exact.liabilityBeforeOtherCredits);add(column.filerId+'-withheld',name+' · retención registrada',column.withholdingForReview);}
   if(facts.marriedSettlement){const settled=settlePr2026MarriedCase(context.source,prepared,facts.marriedSettlement);technicalPending.push(...settled.pending);if(!settled.pending.length){if(settled.jointSettlement){add('joint-due','Conjunta · pago estimado del cálculo',settled.jointSettlement.balanceDueCandidate);add('joint-overpayment','Conjunta · sobrepago estimado del cálculo',settled.jointSettlement.overpaymentCandidate);}for(const p of settled.byFiler){const name=p.filerId===facts.married.filers[0]?'Contribuyente':'Cónyuge';add(p.filerId+'-due',name+' · pago estimado del cálculo',p.settlement.balanceDueCandidate);add(p.filerId+'-overpayment',name+' · sobrepago estimado del cálculo',p.settlement.overpaymentCandidate);}}}
  }else{
   const prepared=preparePr2026ControlledCase(working);technicalPending.push(...prepared.pending);
   if(!prepared.core||prepared.core.status!=='candidate-computed')technicalPending.push(...(prepared.core?.pending??['review-scope-and-bases']));
   if(facts.settlement)for(const row of [...facts.settlement.credits,...facts.settlement.payments]){
    const proof=context.source.documents.filter(d=>d.id===row.evidenceId&&!d.deletedAt);
    if(proof.length!==1||proof[0].version!==row.documentVersion||context.source.documents.some(d=>d.supersedesId===row.evidenceId&&!d.deletedAt))technicalPending.push('settlement-current-document-evidence');
    if('appliedToThisYearReviewed' in row&&row.kind==='withholding'){
     const ids=new Set(context.source.statements.filter(s=>s.documentId===row.evidenceId&&s.year===2026&&['received','corrected'].includes(s.status)).flatMap(s=>context.source.links.filter(l=>l.statementId===s.id).map(l=>l.movementId)));
     if(proof[0]?.movementId)ids.add(proof[0].movementId);
     const records=context.source.movements.filter(m=>ids.has(m.id)&&!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-'));
     if(!records.length||records.some(m=>m.withholdingCents===null)||records.reduce((sum,m)=>sum+BigInt(m.withholdingCents??0),0n)!==BigInt(row.amount.cents))technicalPending.push('settlement-withholding-document-reconciliation');
    }
   }
   if(working.deductions.ira.taxpayers.length){
    // Individual remuneration comes from the same read-only workpaper, never
    // deposits, pensions or an unrestricted amount typed as earned income.
    if(working.deductions.exemptions.status!=='individual'||working.deductions.ira.taxpayers.length!==1)technicalPending.push('IRA-household-remuneration-allocation-review');
    else{
     const p=working.deductions.ira.taxpayers[0],salary=prepared.annexes.activities.find(a=>a.activity==='salary')?.grossCents??0;
     const business=prepared.business;
     const adjusted='losses' in (business??{})?(business as NonNullable<typeof prepared.business>&{losses:{businessIncomeCents:number|null}|null}).losses?.businessIncomeCents??0:0;
     const review=facts.iraCompensationReview;
     const remuneration=review?preparePr2026IraCompensation(context.source,[{taxpayerId:p.id,salaryCents:salary,adjustedBusinessIncomeCents:adjusted,businesses:business&&'businesses' in business?business.businesses:[]}],review):null;
     if(remuneration)technicalPending.push(...remuneration.pending);
     const maximum=remuneration?.byTaxpayer[0]?.eligibleEarnedIncomeCents??salary;
     if(p.eligibleEarnedIncome.verified&&p.eligibleEarnedIncome.cents>maximum)technicalPending.push('IRA-earned-income-reconciliation');
    }
   }
   if(prepared.core&&'exact' in prepared.core)add('tax-before-credits','Contribución estimada antes de otros créditos',prepared.core.exact.liabilityBeforeOtherCredits);
   if(facts.settlement){const settled=settlePr2026ControlledCase(prepared,facts.settlement);technicalPending.push(...settled.pending);if(!settled.pending.length){add('due','Pago estimado del cálculo',settled.balanceDueCandidate);add('overpayment','Sobrepago estimado del cálculo',settled.overpaymentCandidate);}}
  }
  return {...base,fields:technicalPending.length?fields.map(f=>({...f,state:'pending' as const,valueCents:null})):fields,calculationAvailable:!technicalPending.length&&fields.some(f=>f.valueCents!==null),missing:[...new Set(technicalPending.map(explanation))]};
 }catch(error){if(!(error instanceof UserInputError))return {...base,missing:['Faltan datos del cálculo. Completa la entrevista y vuelve a guardarla.']};return {...base,missing:[error.message]};}
}
