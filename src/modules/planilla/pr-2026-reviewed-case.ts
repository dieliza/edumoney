import {coordinateIraBankQuarterExclusion2026} from './pr-2026-ira-bank-quarter-coordination';
import {iraInterestTreatment2026} from './pr-2026-ira-bank-exclusion';
import {reviewDirectIraConversions2026,type DirectIraConversion2026} from './pr-2026-ira-conversions';
import {coordinateIraBankExclusion2026} from './pr-2026-ira-bank-coordination';
import {reconcileCapitalShort2026,type CapitalShortReview2026} from './pr-2026-capital-short';
import {reconcileIraHomeDeferrals2026,type IraHomeDeferral2026} from './pr-2026-ira-home-deferrals';
import {reconcileOrdinaryIraWithdrawals2026,type OrdinaryIraWithdrawal2026} from './pr-2026-ira-ordinary-withdrawals';
import {reconcileQualifiedIraWithdrawals2026,type QualifiedIraWithdrawal2026} from './pr-2026-ira-qualified-withdrawals';
import {reconcileIraRollovers2026,type IraRollover2026} from './pr-2026-ira-rollovers';
import {reviewSettlementEvidence2026} from './pr-2026-settlement-evidence';
import {covidHistoricalAdvice2026} from './pr-2026-review-labels';
import {exact,rational,safe} from './pr-2026-exact';
import {reconcileSalaryBasis2026,type SalaryBasisReview2026} from './pr-2026-salary-basis';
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
 capitalShort?:CapitalShortReview2026;
 salaryBasisReview?:SalaryBasisReview2026;
 iraCompensationReview?:IraCompensationReview;
 annualIraCertificates?:AnnualIraCertificate2026[];
 iraRollovers?:IraRollover2026[];
 iraHomeDeferrals?:IraHomeDeferral2026[];
 ordinaryIraWithdrawals?:OrdinaryIraWithdrawal2026[];
 qualifiedIraWithdrawals?:QualifiedIraWithdrawal2026[];
 working:Omit<Parameters<typeof preparePr2026ControlledCase>[0],'source'|'answers'|'sourceBackedNonTaxableIncomeCents'>;
 married?:Married2026Facts;
 settlement?:VersionedSettlementReview;
 marriedSettlement?:Parameters<typeof settlePr2026MarriedCase>[2];
};
export function validateReviewedCase2026(value:ReviewedCase2026,year:number){
 const fail=()=>{throw new UserInputError('Revisa los datos del cálculo de Puerto Rico 2026.');};
 if(year!==2026||!value||value.schemaVersion!==1||!value.working||!Array.isArray(value.working.assignments)||!value.working.facts||!value.working.deductions||'source' in value.working||'answers' in value.working||'sourceBackedNonTaxableIncomeCents' in value.working||value.married&&value.settlement||!value.married&&value.marriedSettlement)fail();
 for(const key of ['iraHomeDeferrals','ordinaryIraWithdrawals','qualifiedIraWithdrawals','iraRollovers','annualIraCertificates'] as const)if(value[key]!==undefined&&!Array.isArray(value[key]))fail();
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
const explanation=(key:string)=>key==='IRA-conversion-married-retention-review'?'El cómputo opcional o separado con retención de conversión IRA requiere su coordinación específica.':key.startsWith('IRA-conversion-election')?'Revisa la categoría legal de la elección documentada del10%, los requisitos de fuentePR o sistema público de retiro según corresponda, elección anterior al pago, base certificada, neto y retención efectivamente remitida. No es penalidad ni otro ingreso financiero.':key.startsWith('IRA-conversion')?'Revisa la conversión cualificada entre IRA deducible y no deducible de Puerto Rico del mismo titular, versiones y base certificada; si hubo retiro, concilia su reinversión completa dentro de60 días. Es ingreso tributable revisado, sin efectivo nuevo ni aportación anual nueva; no aplica penalidad temprana al caso cualificado. La retención bancaria ordinaria exige débito registrado y exclusión anual coordinada. Las elecciones preferenciales requieren su prueba específica; prepagos y otras modalidades mantienen revisión separada.':(key.startsWith('IRA-bank-election-quarter')||key.startsWith('IRA-bank-quarter'))?'Concilia la exclusión aplicada al retener en el trimestre del pago: máximo25USD entre la institución seleccionada, los retiros revisados y lo aplicado fuera de ellos. Revisa la certificación vigente y no la confundas con la exclusión anual de100USD.':key.startsWith('IRA-final')||key.startsWith('IRA-bank-election')||key.startsWith('preferential-rates')?'Revisa la categoría legal de la elecciónIRA del10%, su certificación institucional, elección anterior al pago, base, parte tributable y retención conciliada. No es penalidad ni un segundo pago. El cómputo opcional/separado y porcentajes que requieren redondeo oficial mantienen revisión específica.':key.startsWith('capital-carry')?'Revisa saldos de origen, planilla2025 radicada, usos hasta iniciar2026, documentos vigentes y ausencia de duplicados. Arrastres ordinarios individuales o conjuntos de los mismos cónyuges:7 años y máximo90% del neto corriente realizado, aplicados primero a ganancias cortas y luego largas. Cómputo opcional/separado, cambios de cónyuges o modalidad, regímenes especiales y redondeos requieren su revisión específica.':key.startsWith('capital-loss-limit')?'El exceso corriente se limita al menor entre la pérdida,1,000USD y el ingreso neto calculado sin capital. Revisa fuentes y deducciones completas; cónyuges con cómputo opcional/separado, deducciones o créditos especiales y redondeos requieren su coordinación específica.':key.startsWith('capital-net')?'Revisa la compensación anual y la elegibilidad de cada pérdida corriente, incluyendo recompras de valores y restricciones de relacionados. Se admite compensar pérdidas hasta las ganancias corrientes; los arrastres y combinaciones especiales requieren su cálculo específico. El exceso corriente aplica su límite legal al revisar todas las deducciones.':key.startsWith('capital-preference')?'Revisa la comparación entre tasas normales y tasas preferenciales admitidas del10%/15%, la atribución de deducciones y la base alterna. Créditos, deducciones especiales y porcentajes que requieren redondeo oficial necesitan su coordinación específica.':key.startsWith('capital-short')?'Revisa ventas en efectivo de valores cotizados fuera de retiro/negocio, periodo de posesión, base ajustada, gastos y documentos vigentes. Se concilia la ganancia, no todo el precio de venta. El largo plazo compara15% con tasas normales. El exceso corriente aplica su límite legal; los arrastres ordinarios individuales requieren su revisión por origen. Regímenes especiales y combinaciones de negocio requieren su cálculo específico.':key.startsWith('IRA-home-disposition')?'Revisa la fecha y escritura de disposición, el cálculo documentado de la venta y el reconocimiento ordinario de la IRA diferida. Una pérdida o exención de la propiedad no elimina ese ingreso. Una ganancia de capital tributable requiere su cálculo específico antes de cerrar.':key==='IRA-home-deferral-birth-date'?'Comprueba la fecha de nacimiento del titular para revisar la penalidad del retiro.':key==='IRA-home-deferral-notarized-affidavit'?'Antes de60 años, la excepción por primera residencia requiere declaración jurada ante notario y evidencia sometidas al fiduciario al solicitar el retiro.':key.startsWith('IRA-home-deferral')?'Revisa la opción de compra o el contrato de construcción con costos y etapas sometido al fiduciario, la evidencia del uso de fondos y la base exenta atribuida a esta distribución. Debe utilizarse íntegramente el retiro en15 días; es ingreso diferido que tributará al disponer de la residencia, no una exención permanente.':key.startsWith('IRA-ordinary-withdrawal-interest-')?'Concilia el interés bancario elegible, su elección ordinaria o preferencial, retención y exclusión anual por titular en todas sus instituciones. El motor aplica como máximo100USD por persona, descontando lo ya usado fuera de estos retiros; si varias distribuciones comparten un remanente, comprueba su asignación. Penalidades y retención a no residentes no son este crédito.':key==='IRA-ordinary-withdrawal-penalty-exception-evidence'?'La excepción a penalidad requiere declaración jurada notariada, certificación de la entidad exigida y evidencia específica presentada al fiduciario. No exime el ingreso ordinario ni sustituye otras reglas de distribución.':key.startsWith('IRA-ordinary-withdrawal')?'Revisa el retiro ordinario del propio titular: desde60 años o antes con penalidad ordinaria del10% ya retenida y remitida por el fiduciario, conciliada por separado. IRA deducible de Puerto Rico, documento vigente, base exenta y parte tributable certificadas; una retención ordinaria debe conciliar con su ajuste IRA registrado y no ser penalidad ni contribución final, sin elección preferencial ni eventos especiales. Concilia el ingreso existente para evitar duplicarlo.':key.startsWith('IRA-qualified-withdrawal')?'Revisa la distribución de una IRA no deducible cualificada de Puerto Rico: propio titular de60 años o más o beneficiario individual después del fallecimiento, con documento vigente y sin devoluciones de excesos, conversiones ni retenciones pendientes.':key.startsWith('IRA-rollover')||key==='IRA-direct-rollover-specific-review'||key==='IRA-withdrawal-treatment-pending'?'Revisa el rollover completo entre dos IRA deducibles de Puerto Rico: mismo titular, documentos vigentes, reinversión en60 días o traspaso directo cualificado con la revisión del historial y del desembolso que corresponda a la modalidad. Otros retiros, conversiones y tratamientos especiales requieren su revisión específica.':key==='credit-separate-form-481.1-required'?'Este crédito se reclama por separado mediante el Formulario 481.1; no se suma al reintegro de la 482.':key==='credit-earned-income-2026-verified-rule-required'?'El crédito por trabajo de 2026 requiere sus parámetros oficiales verificados; no se reutilizan valores de 2025.':key.includes('underlying-evidence-reuse')?'El mismo comprobante o movimiento respalda más de una partida. Revisa los duplicados antes de calcular créditos o pagos.':key.startsWith('pension-cost-')?'Revisa costo original, remanente, meses y documentos vigentes de una sola pensión vitalicia ordinaria. Planes con orden especial, traspasos y beneficiarios requieren validación adicional.':key.startsWith('asset-automobile')?'Revisa el calendario vigente del automóvil sobre base limitada, historial y uso comercial. Arrendamientos, vendedores y disposiciones requieren tratamiento específico.':key==='asset-real-property-qualification'?'Comprueba clasificación del inmueble, terreno excluido, uso completamente tributable y método de línea recta; no se incluyen uso personal ni regímenes especiales.':key==='business-rental-scope-review'?'Revisa contratos y gastos del alquiler ordinario; uso personal, alojamiento transitorio y exenciones especiales siguen pendientes.':key==='prior-loss-2020-current-evidence-required'?covidHistoricalAdvice2026:key==='prior-loss-origin-special-review'?'Revisa un arrastre ordinario de 2021–2025 o el remanente principal COVID de 2020 con sus comprobaciones. Otros años y tratamientos siguen pendientes. '+covidHistoricalAdvice2026:key.includes('allocation-order')?'La compensación parcial entre varios negocios requiere verificar el orden y la atribución por cónyuge; este caso sigue pendiente de validación.':key.includes('stale')?'El expediente cambió: vuelve a revisar y guardar los datos.':key.includes('withholding')?'Concilia las retenciones con los comprobantes y su titular.':key.includes('IRA')?'Revisa titularidad, aportaciones y remuneración elegible de IRA.':key.includes('loss')?'Revisa la modalidad y el tratamiento de las pérdidas de negocios.':key.includes('pension')?'Revisa los participantes y los comprobantes de pensión.':key.includes('rounding')?'El resultado requiere una regla oficial de redondeo todavía no verificada.':key.includes('mortgage')?'Revisa los datos y documentos de la hipoteca.':key.includes('evidence')||key.includes('document')?'Revisa los documentos y sus versiones vigentes.':key.includes('scope')||key.includes('special')?'El caso contiene datos de alcance especial pendientes de revisión.':'Revisa los ingresos, deducciones y datos pendientes del cuestionario.';
export function evaluateReviewedCase2026(c:Closure,mode:'review'|'laboratory',context?:{source:TaxSnapshot;fingerprint:string}){
 const fields:PlanField[]=[],technicalPending:string[]=[];
 let completedBalance:{finalAmountCents:number;balanceType:'payment'|'refund'|'zero'}|null=null;
 const completeBalance=(due:ExactCents|null,overpayment:ExactCents|null)=>{
  if(!due||!overpayment||due.denominator!=='1'||overpayment.denominator!=='1')return;
  const debit=BigInt(due.numerator),credit=BigInt(overpayment.numerator);
  if(debit<0n||credit<0n||debit>0n&&credit>0n){technicalPending.push('settlement-inconsistent-balance');return;}
  const amount=safe(debit-credit);
  completedBalance={finalAmountCents:amount,balanceType:amount>0?'payment':amount<0?'refund':'zero'};
 };
 const base={year:c.year,catalogVersion:'PR-2026-reviewed-case.1',autonomousEnabled:true as const,calculationAvailable:false,userReview:c.review??{name:'',confirmed:false,notes:''},mode,fields,missing:[] as string[],excluded:[] as string[],validationPending:['Cálculo de revisión, no es una planilla radicada. Formulario y redondeo oficiales de 2026 pendientes.'],finalAmountCents:null as number|null,balanceType:null as 'payment'|'refund'|'zero'|null,notice:'Revisión contributiva de EduMoney 2026 — no radicada'};
 if(!context||context.source.year!==2026||context.fingerprint!==JSON.stringify(context.source))return {...base,missing:['El expediente cambió o no está disponible: revisa y guarda la entrevista.']};
 try{
  const facts=c.review2026!;validateReviewedCase2026(facts,c.year);
  const iraOwners=facts.married?.filers??(facts.working.deductions.exemptions.status==='joint'?['a','b']:['a']);
  const capital=reconcileCapitalShort2026(context.source,facts.capitalShort,iraOwners,!!facts.married||facts.working.deductions.exemptions.status==='joint',!!facts.married);
  if(capital.pending.length)return {...base,missing:capital.pending.map(explanation)};
  if(facts.capitalShort?.trades.length&&(facts.working.businessAdjustments||facts.working.marriedBusinesses))return {...base,missing:[explanation('capital-short-business-combination')]};
  if(capital.source.reviewedCurrentCapitalLoss&&facts.married)return {...base,missing:[explanation('capital-loss-limit-married-coordination')]};
  const homeDeferrals=reconcileIraHomeDeferrals2026(capital.source,facts.iraHomeDeferrals??[],iraOwners);
  if(homeDeferrals.pending.length)return {...base,missing:homeDeferrals.pending.map(explanation)};
  const conversionRows=(facts.iraRollovers??[]).filter(r=>r.mode==='direct-taxable-conversion'||r.mode==='indirect-taxable-conversion').map(r=>({...r,...r.conversionReview,conversionKind:r.mode==='indirect-taxable-conversion'?'indirect':'direct'}) as DirectIraConversion2026);
  const distributionLines=new Set<string>();for(const row of [...(facts.ordinaryIraWithdrawals??[]),...conversionRows]){const d=homeDeferrals.source.documents.find(d=>d.id===row.documentId&&!d.deletedAt),key=JSON.stringify([/^[a-f0-9]{64}$/i.test(d?.sha256??'')?d!.sha256.toLowerCase():row.documentId,row.certificateLineId.trim()]);if(distributionLines.has(key))return {...base,missing:[explanation('IRA-conversion-document-line-reuse')]};distributionLines.add(key);}
  const conversionPreview=reviewDirectIraConversions2026(homeDeferrals.source,conversionRows,iraOwners);
  if(conversionPreview.pending.length)return {...base,missing:conversionPreview.pending.map(explanation)};
  const ordinaryBankRows=(facts.ordinaryIraWithdrawals??[]).filter(r=>iraInterestTreatment2026(r)==='eligible-reviewed'&&r.interestCreditReview);
  if(ordinaryBankRows.some(r=>r.interestCreditReview?.bankQuarterReview&&r.prSourceElectionReview?.bankQuarterReview&&JSON.stringify(r.interestCreditReview.bankQuarterReview)!==JSON.stringify(r.prSourceElectionReview.bankQuarterReview)))return {...base,missing:[explanation('IRA-bank-election-quarter-contradictory-proof')]};
  const bankQuarter=coordinateIraBankQuarterExclusion2026(homeDeferrals.source,[...ordinaryBankRows.map(r=>({id:'ordinary:'+r.id,taxpayerId:r.taxpayerId,paymentDate:homeDeferrals.source.ira?.withdrawals.find(w=>w.id===r.withdrawalId)?.date??'',certifiedEligibleInterest:r.interestCreditReview!.certifiedEligibleTaxableInterest,certifiedExclusionAtSource:r.interestCreditReview!.certifiedAnnualExclusionAtSource??{cents:0,verified:true},quarterReview:r.interestCreditReview!.bankQuarterReview??r.prSourceElectionReview?.bankQuarterReview})),...conversionPreview.reviewed.filter(r=>r.interestCreditReview).map(r=>({id:'conversion:'+r.id,taxpayerId:r.taxpayerId,paymentDate:r.date,certifiedEligibleInterest:r.interestCreditReview!.certifiedEligibleTaxableInterest,certifiedExclusionAtSource:r.interestCreditReview!.certifiedAnnualExclusionAtSource??{cents:0,verified:true},quarterReview:r.interestCreditReview!.bankQuarterReview}))],iraOwners);
  if(bankQuarter.pending.length)return {...base,missing:bankQuarter.pending.map(explanation)};
  const bankCoordination=coordinateIraBankExclusion2026(facts.ordinaryIraWithdrawals??[],conversionPreview.reviewed.filter(r=>r.interestCreditReview).map(r=>({id:r.id,taxpayerId:r.taxpayerId,interestTreatment:'eligible-reviewed' as const,interestCreditReview:r.interestCreditReview})));
  if(bankCoordination.pending.length)return {...base,missing:bankCoordination.pending.map(explanation)};
  const ordinaryWithdrawals=reconcileOrdinaryIraWithdrawals2026(homeDeferrals.source,facts.ordinaryIraWithdrawals??[],iraOwners,bankCoordination.ordinary);
  if(ordinaryWithdrawals.pending.length)return {...base,missing:ordinaryWithdrawals.pending.map(explanation)};
  if(ordinaryWithdrawals.preferentialPayments.length&&facts.married)return {...base,missing:[explanation('IRA-final-married-columns-review')]};
  let settlement=facts.settlement;
  if(settlement&&ordinaryWithdrawals.preferentialPayments.length){
   const grouped=new Map<string,{documentVersion:number;amountCents:number}>();
   for(const p of ordinaryWithdrawals.preferentialPayments){const old=grouped.get(p.documentId);grouped.set(p.documentId,{documentVersion:p.documentVersion,amountCents:safe(BigInt(old?.amountCents??0)+BigInt(p.amountCents))});}
   const payments=[...grouped].filter(([id])=>!settlement!.payments.some(p=>p.kind==='withholding'&&p.evidenceId===id)).map(([id,p])=>({id:'ira-preferential-withholding:'+id,evidenceId:id,documentVersion:p.documentVersion,year:2026,kind:'withholding' as const,amount:{cents:p.amountCents,verified:true},appliedToThisYearReviewed:true}));
   settlement={...settlement,payments:[...settlement.payments,...payments]};
  }
  const qualifiedWithdrawals=reconcileQualifiedIraWithdrawals2026(ordinaryWithdrawals.source,facts.qualifiedIraWithdrawals??[],iraOwners);
  if(qualifiedWithdrawals.pending.length)return {...base,missing:qualifiedWithdrawals.pending.map(explanation)};
  const rollovers=reconcileIraRollovers2026(qualifiedWithdrawals.source,facts.iraRollovers??[],iraOwners,{bankExclusion:bankCoordination.conversions,reservedAdjustmentIds:ordinaryWithdrawals.usedAdjustmentIds});
  if(rollovers.pending.length)return {...base,missing:rollovers.pending.map(explanation)};
  if(rollovers.conversionWithheldCents&&facts.married)return {...base,missing:[explanation('IRA-conversion-married-retention-review')]};
  if(settlement&&rollovers.withholdingPayments.length){const grouped=new Map<string,{documentVersion:number;amountCents:number}>();for(const p of rollovers.withholdingPayments){const prior=grouped.get(p.documentId);grouped.set(p.documentId,{documentVersion:p.documentVersion,amountCents:safe(BigInt(prior?.amountCents??0)+BigInt(p.amountCents))});}settlement={...settlement,payments:[...settlement.payments,...[...grouped].filter(([id])=>!settlement!.payments.some(p=>p.kind==='withholding'&&p.evidenceId===id)).map(([id,p])=>({id:'ira-conversion-withholding:'+id,evidenceId:id,documentVersion:p.documentVersion,year:2026,kind:'withholding' as const,amount:{cents:p.amountCents,verified:true},appliedToThisYearReviewed:true}))]};}
  const taxSource=rollovers.source,ira=taxSource.ira;
  const claimed=facts.working.deductions.ira.contributions.filter(c=>c.year===2026&&c.kind!=='opening-balance');
  if(ira?.problems.length)return {...base,missing:['Hay aportaciones IRA que debes conciliar con sus transferencias registradas.']};
  if(ira?.withdrawals.length)return {...base,missing:['Los retiros IRA requieren revisar su tratamiento contributivo antes de completar este cálculo.']};
  if(claimed.length&&!ira)return {...base,missing:['Abre el expediente actualizado para comprobar las aportaciones IRA registradas.']};
  const certificates=facts.annualIraCertificates?.length?reconcileAnnualIraCertificates2026(taxSource,facts.annualIraCertificates,rollovers.destinationAccountIds):null;
  if(certificates?.pending.length)return {...base,missing:['Revisa la certificación anual IRA y su conciliación con las aportaciones registradas.']};
  const seenCertificateClaims=new Set<string>();
  for(const c of claimed){const certified=certificates?.contributions.find(r=>r.id===c.id);if(certified){if(seenCertificateClaims.has(c.id)||c.cents!==certified.cents||c.taxpayerId!==certified.taxpayerId||c.accountType!==certified.accountType)return {...base,missing:['La aportación IRA no coincide con su certificación anual.']};seenCertificateClaims.add(c.id);continue;}const matches=ira?.contributions.filter(r=>r.id===c.id&&!r.reversed)??[];const account=ira?.accounts.find(a=>a.id===matches[0]?.accountId);if(c.kind!=='contribution'||certificates?.replacedAccountIds.includes(matches[0]?.accountId??'')||matches.length!==1||c.cents!==matches[0].amountCents||c.accountType!==account?.type)return {...base,missing:['Una aportación IRA cambió, fue revertida o no coincide con el importe registrado. Revisa y vuelve a guardar.']};}
  const salaryBasis=facts.salaryBasisReview?reconcileSalaryBasis2026(taxSource,facts.salaryBasisReview):null;
  if(salaryBasis?.pending.length)return {...base,missing:['Concilia salarios tributables, exclusiones de nómina y los comprobantes vigentes. No se descuentan aportaciones patronales otra vez.']};
  if(facts.salaryBasisReview&&facts.married&&facts.salaryBasisReview.groups.some(g=>!facts.married!.filers.includes(g.taxpayerId)||g.movements.some(m=>!facts.married!.incomes.some(r=>r.movementId===m.movementId&&r.kind==='salary'&&r.ownerId===g.taxpayerId))))return {...base,missing:['Revisa el titular de cada comprobante salarial y su distribución entre cónyuges.']};
  if(facts.salaryBasisReview&&!facts.married&&facts.working.deductions.exemptions.status==='individual'&&new Set(facts.salaryBasisReview.groups.map(g=>g.taxpayerId)).size>1)return {...base,missing:['Una planilla individual no puede combinar comprobantes de distintos contribuyentes.']};
  if(facts.salaryBasisReview&&!facts.married&&facts.working.deductions.exemptions.status==='individual'&&facts.working.deductions.ira.taxpayers.some(p=>facts.salaryBasisReview!.groups.some(g=>g.taxpayerId!==p.id)))return {...base,missing:['Concilia el titular de IRA con el contribuyente de los comprobantes salariales.']};
  const reviewedSource=salaryBasis?.source??taxSource;
  const ordinaryIds=new Set([...capital.assignments,...homeDeferrals.assignments,...ordinaryWithdrawals.assignments,...rollovers.assignments].map(a=>a.movementId));
  const working={...facts.working,source:reviewedSource,sourceBackedNonTaxableIncomeCents:safe(BigInt(capital.grossProceedsCents??0)+BigInt(homeDeferrals.reviewedGrossCents??0)+BigInt(ordinaryWithdrawals.exemptBasisCents??0)+BigInt(ordinaryWithdrawals.annualBankInterestExclusionCents??0)+BigInt(qualifiedWithdrawals.exemptWithdrawalCents??0)+BigInt(rollovers.nonTaxableRolloverCents??0)+BigInt(rollovers.conversionBaseCents??0)+BigInt(rollovers.conversionBankExclusionCents??0)),answers:c.guided?.respuestas,assignments:[...facts.working.assignments.filter(a=>!ordinaryIds.has(a.movementId)),...capital.assignments,...homeDeferrals.assignments,...ordinaryWithdrawals.assignments,...rollovers.assignments]};
  const married=facts.married?{...facts.married,incomes:[...facts.married.incomes.filter(r=>!ordinaryIds.has(r.movementId)),...capital.incomeOwners,...homeDeferrals.incomeOwners,...ordinaryWithdrawals.incomeOwners,...rollovers.incomeOwners]}:null;
  const add=(id:string,label:string,value:ExactCents|null|undefined)=>{
   const integer=value?.denominator==='1',reason=value&&!integer?`Resultado exacto: ${value.numerator}/${value.denominator} centavos; pendiente de redondeo oficial.`:'Resultado con los datos revisados del expediente actual.';
   fields.push({id,label,state:integer?'calculated':'pending',valueCents:integer?safe(BigInt(value.numerator)):null,reason,sourceIds:[...c.sourceIds]});
   if(value&&!integer)technicalPending.push('official-rounding-required');
  };
  if(facts.capitalShort)add('capital-short-gain','Ganancias de valores, después de base y gastos de venta',exact(rational(BigInt(capital.gainCents??0))));
  if(capital.carryover){for(const r of capital.carryover.byOrigin){add('capital-carry-'+r.id+'-used','Arrastre de'+r.originYear+' aplicado',exact(rational(BigInt(r.appliedCents))));add('capital-carry-'+r.id+'-left','Arrastre de'+r.originYear+' elegible remanente',exact(rational(BigInt(r.remainingEligibleCents))));if(r.expiredCents)add('capital-carry-'+r.id+'-expired','Arrastre de'+r.originYear+' vencido: no deducido',exact(rational(BigInt(r.expiredCents))));}}
  if(capital.netting){add('capital-current-short-net','Capital corriente: neto a corto plazo antes de compensar categorías',exact(rational(BigInt(capital.netting.shortNetCents))));add('capital-current-long-net','Capital corriente: neto a largo plazo antes de compensar categorías',exact(rational(BigInt(capital.netting.longNetCents))));}
  if(capital.longTermGainCents)add('capital-long-gain','Ganancias de valores a largo plazo sujetas a comparación de tasas',exact(rational(BigInt(capital.longTermGainCents))));
  if(homeDeferrals.recognizedIncomeCents)add('ira-home-recognized','IRA · ingreso diferido reconocido al disponer de residencia',exact(rational(BigInt(homeDeferrals.recognizedIncomeCents))));
  if(homeDeferrals.exemptBasisCents)add('ira-home-exempt-basis','IRA · primera residencia: base exenta certificada, no es ingreso diferido',exact(rational(BigInt(homeDeferrals.exemptBasisCents))));
  if(homeDeferrals.deferredIncomeCents)add('ira-home-deferred','IRA · primera residencia: ingreso diferido hasta disponer de la propiedad',exact(rational(BigInt(homeDeferrals.deferredIncomeCents))));
  if(rollovers.conversionBankExclusionCents)add('ira-conversion-bank-exclusion','Conversión IRA · parte de la exclusión bancaria anual compartida',exact(rational(BigInt(rollovers.conversionBankExclusionCents))));
  if(rollovers.conversionWithheldCents)add('ira-conversion-withheld','Conversión IRA · retención documentada conciliada y acreditada una sola vez',exact(rational(BigInt(rollovers.conversionWithheldCents))));
  if(ordinaryWithdrawals.annualBankInterestExclusionCents)add('ira-bank-exclusion','Exclusión bancaria anual aplicada a estas distribucionesIRA, separada de la base de la cuenta',exact(rational(BigInt(ordinaryWithdrawals.annualBankInterestExclusionCents))));
  if(ordinaryWithdrawals.paidEarlyPenaltyCents)add('ira-early-penalty-paid','Penalidad IRA temprana ya retenida: no es crédito de retención ordinaria ni se cobra otra vez',exact(rational(BigInt(ordinaryWithdrawals.paidEarlyPenaltyCents))));
  if(ordinaryWithdrawals.preferentialWithholdingCents)add('ira-preferential-withheld','Retención IRA por elección10% conciliada · se acredita una vez al liquidar',exact(rational(BigInt(ordinaryWithdrawals.preferentialWithholdingCents))));
  if(ordinaryWithdrawals.withholdingCents)add('ira-ordinary-withheld','Retención IRA ordinaria conciliada',exact(rational(BigInt(ordinaryWithdrawals.withholdingCents))));
  if(ordinaryWithdrawals.exemptBasisCents)add('ira-ordinary-exempt-basis','Distribución IRA · base exenta certificada',exact(rational(BigInt(ordinaryWithdrawals.exemptBasisCents))));
  if(ordinaryWithdrawals.taxableWithdrawalCents)add('ira-ordinary-withdrawal','Distribución IRA · ingreso tributable revisado',exact(rational(BigInt(ordinaryWithdrawals.taxableWithdrawalCents))));
  if(qualifiedWithdrawals.exemptWithdrawalCents)add('ira-qualified-withdrawal','Distribución IRA no deducible cualificada · exenta revisada',exact(rational(BigInt(qualifiedWithdrawals.exemptWithdrawalCents))));
  if(rollovers.conversionTaxableCents)add('ira-conversion-taxable','Conversión IRA a no deducible · ingreso tributable sin efectivo nuevo',exact(rational(BigInt(rollovers.conversionTaxableCents))));
  if(rollovers.conversionBaseCents)add('ira-conversion-base','Conversión IRA · base exenta certificada de la distribución',exact(rational(BigInt(rollovers.conversionBaseCents))));
  if(rollovers.nonTaxableRolloverCents)add('ira-rollover','Rollover IRA revisado · no es una aportación deducible nueva',exact(rational(BigInt(rollovers.nonTaxableRolloverCents))));
  if(facts.married){
   const prepared=preparePr2026MarriedCase(working,married!);technicalPending.push(...prepared.pending);
   for(const p of prepared.workpaper.pensions?.byPerson??[]){if(p.remainingCostCents!==null){add(p.personId+'-pension-cost','Costo de pensión recuperado este año',exact(rational(BigInt(p.costRecoveryCents))));add(p.personId+'-pension-cost-left','Costo de pensión pendiente de recuperar',exact(rational(BigInt(p.remainingCostCents))));}}
   for(const owner of prepared.workpaper.marriedBusinesses?.byFiler??[])for(const series of owner.result.priorLossSeriesResults)for(const year of series.byYear){const name=owner.filerId===facts.married.filers[0]?'Contribuyente':'Cónyuge';add(series.businessId+'-'+year.originYear+'-prior-used',name+' · negocio '+(owner.result.businesses.findIndex(b=>b.id===series.businessId)+1)+' · pérdida de '+year.originYear+' utilizada',year.deduction);add(series.businessId+'-'+year.originYear+'-prior-left',name+' · remanente de pérdida de '+year.originYear,year.remaining);}
   if(claimed.length){add('ira-cash','Aportaciones IRA conciliadas',exact(rational(claimed.reduce((n,c)=>n+BigInt(c.cents),0n))));const deduction=prepared.iraByTaxpayer.some(p=>p.deductionCents===null)?null:prepared.iraByTaxpayer.reduce((n,p)=>n+BigInt(p.deductionCents??0),0n);add('ira-deduction','Deducción IRA estimada (no es ahorro contributivo)',deduction===null?null:exact(rational(deduction)));}
   for(const column of prepared.columns){const name=column.filerId===facts.married.filers[0]?'Contribuyente':'Cónyuge';add(column.filerId+'-net',name+' · ingreso neto',column.taxableNet);add(column.filerId+'-tax',name+' · contribución antes de otros créditos',column.core?.exact.liabilityBeforeOtherCredits);add(column.filerId+'-withheld',name+' · retención registrada',column.withholdingForReview);}
   if(facts.marriedSettlement){const settled=settlePr2026MarriedCase(reviewedSource,prepared,facts.marriedSettlement);technicalPending.push(...settled.pending);if(!settled.pending.length){if(settled.jointSettlement){add('joint-due','Conjunta · pago estimado del cálculo',settled.jointSettlement.balanceDueCandidate);add('joint-overpayment','Conjunta · sobrepago estimado del cálculo',settled.jointSettlement.overpaymentCandidate);completeBalance(settled.jointSettlement.balanceDueCandidate,settled.jointSettlement.overpaymentCandidate);}for(const p of settled.byFiler){const name=p.filerId===facts.married.filers[0]?'Contribuyente':'Cónyuge';add(p.filerId+'-due',name+' · pago estimado del cálculo',p.settlement.balanceDueCandidate);add(p.filerId+'-overpayment',name+' · sobrepago estimado del cálculo',p.settlement.overpaymentCandidate);}}}
  }else{
   const prepared=preparePr2026ControlledCase(working);technicalPending.push(...prepared.pending);
   if(!prepared.core||prepared.core.status!=='candidate-computed')technicalPending.push(...(prepared.core?.pending??['review-scope-and-bases']));
   if(settlement){technicalPending.push(...reviewSettlementEvidence2026(reviewedSource,[...settlement.credits,...settlement.payments]));const reserved=[...(prepared.personalScheduleA?.usedDocumentIds??[]),...(prepared.education?.usedDocumentIds??[]),...(prepared.studentPrincipal?.usedDocumentIds??[]),...(prepared.casualties?.usedDocumentIds??[])];technicalPending.push(...reviewSettlementEvidence2026(reviewedSource,settlement.credits,reserved));}
   if(settlement)for(const row of [...settlement.credits,...settlement.payments]){
    const proof=context.source.documents.filter(d=>d.id===row.evidenceId&&!d.deletedAt);
    if(proof.length!==1||proof[0].version!==row.documentVersion||context.source.documents.some(d=>d.supersedesId===row.evidenceId&&!d.deletedAt))technicalPending.push('settlement-current-document-evidence');
    if('appliedToThisYearReviewed' in row&&row.kind==='withholding'){
     const ids=new Set(context.source.statements.filter(s=>s.documentId===row.evidenceId&&s.year===2026&&['received','corrected'].includes(s.status)).flatMap(s=>context.source.links.filter(l=>l.statementId===s.id).map(l=>l.movementId)));
     if(proof[0]?.movementId)ids.add(proof[0].movementId);
     for(const income of [...ordinaryWithdrawals.incomeOwners,...rollovers.incomeOwners])if(income.documentId===row.evidenceId)ids.add(income.movementId);
     const records=reviewedSource.movements.filter(m=>ids.has(m.id)&&!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-'));
     if(!records.length||records.some(m=>m.withholdingCents===null)||records.reduce((sum,m)=>sum+BigInt(m.withholdingCents??0),0n)!==BigInt(row.amount.cents))technicalPending.push('settlement-withholding-document-reconciliation');
    }
   }
   if(working.deductions.ira.taxpayers.length){
    const people=working.deductions.ira.taxpayers,joint=working.deductions.exemptions.status==='joint';
    const salary=prepared.annexes.activities.find(a=>a.activity==='salary')?.grossCents??0;
    if(joint&&(people.length!==2||(salary>0&&!salaryBasis)||facts.salaryBasisReview?.groups.some(g=>!people.some(p=>p.id===g.taxpayerId))||prepared.business&&!prepared.marriedBusinesses))technicalPending.push('IRA-household-remuneration-allocation-review');
    else if(!joint&&people.length!==1)technicalPending.push('IRA-individual-remuneration-allocation-review');
    else{
     const compensationPeople=people.map(p=>{
      const business=joint?prepared.marriedBusinesses?.byFiler.find(row=>row.filerId===p.id)?.result:prepared.business;
      const adjusted=business&&'losses' in business?business.losses?.businessIncomeCents??0:0;
      const ownedSalary=joint?(facts.salaryBasisReview?.groups.filter(g=>g.taxpayerId===p.id).reduce((n,g)=>n+g.box11TaxableSalary.cents,0)??0):salary;
      return {taxpayerId:p.id,salaryCents:ownedSalary,adjustedBusinessIncomeCents:adjusted,businesses:business&&'businesses' in business?business.businesses:[]};
     });
     const remuneration=facts.iraCompensationReview?preparePr2026IraCompensation(reviewedSource,compensationPeople,facts.iraCompensationReview):null;
     if(remuneration)technicalPending.push(...remuneration.pending);
     for(const p of people){const maximum=remuneration?.byTaxpayer.find(r=>r.taxpayerId===p.id)?.eligibleEarnedIncomeCents??compensationPeople.find(r=>r.taxpayerId===p.id)?.salaryCents??0;if(p.eligibleEarnedIncome.verified&&p.eligibleEarnedIncome.cents>maximum)technicalPending.push('IRA-earned-income-reconciliation');}
    }
   }
   if(claimed.length){add('ira-cash','Aportaciones IRA conciliadas',exact(rational(claimed.reduce((n,c)=>n+BigInt(c.cents),0n))));add('ira-deduction','Deducción IRA estimada (no es ahorro contributivo)',prepared.deductions.iraDeductionCents===null?null:exact(rational(BigInt(prepared.deductions.iraDeductionCents))));}
   for(const series of prepared.business?.priorLossSeriesResults??[])for(const year of series.byYear){add(series.businessId+'-'+year.originYear+'-prior-used','Negocio '+((prepared.business?.businesses.findIndex(b=>b.id===series.businessId)??-1)+1)+' · pérdida de '+year.originYear+' utilizada',year.deduction);add(series.businessId+'-'+year.originYear+'-prior-left','Remanente de pérdida de '+year.originYear,year.remaining);}
   for(const p of prepared.pensions?.byPerson??[]){if(p.remainingCostCents!==null){add(p.personId+'-pension-cost','Costo de pensión recuperado este año',exact(rational(BigInt(p.costRecoveryCents))));add(p.personId+'-pension-cost-left','Costo de pensión pendiente de recuperar',exact(rational(BigInt(p.remainingCostCents))));}}
   if(prepared.capitalLossLimit){add('capital-current-loss-deduction','Pérdida corriente de capital admitida en esta revisión',prepared.capitalLossLimit.deductionCents===null?null:exact(rational(BigInt(prepared.capitalLossLimit.deductionCents))));add('capital-current-loss-unused','Pérdida corriente no deducida: seguimiento de arrastre pendiente',prepared.capitalLossLimit.remainingCurrentLossCents===null?null:exact(rational(BigInt(prepared.capitalLossLimit.remainingCurrentLossCents))));}
   if(prepared.core&&'exact' in prepared.core)add('tax-before-credits','Contribución estimada antes de otros créditos',prepared.core.exact.liabilityBeforeOtherCredits);
   if(settlement){const settled=settlePr2026ControlledCase(prepared,settlement);technicalPending.push(...settled.pending);if(!settled.pending.length){add('due','Pago estimado del cálculo',settled.balanceDueCandidate);add('overpayment','Sobrepago estimado del cálculo',settled.overpaymentCandidate);completeBalance(settled.balanceDueCandidate,settled.overpaymentCandidate);}}
  }
  return {...base,...(!technicalPending.length&&completedBalance?completedBalance:{}),fields:technicalPending.length?fields.map(f=>({...f,state:'pending' as const,valueCents:null})):fields,calculationAvailable:!technicalPending.length&&fields.some(f=>f.valueCents!==null),missing:[...new Set(technicalPending.map(explanation))]};
 }catch(error){if(!(error instanceof UserInputError))return {...base,fields:[],missing:['Faltan datos del cálculo. Completa la entrevista y vuelve a guardarla.']};return {...base,fields:[],missing:[error.message]};}
}
