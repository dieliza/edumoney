import {changePrincipalResidenceQualifyingSpouse2026,changePrincipalResidenceOwnership2026,principalResidenceSpouseTemplate2026,changePrincipalResidenceAsset2026,changePrincipalResidenceDocument2026,resetPrincipalResidenceEvidence2026,principalResidenceTemplate2026,type PrincipalResidenceReview2026} from './pr-2026-capital-principal-residence';
import {changeCapitalAssetKind2026,changeInvestmentLandDocument2026,resetInvestmentLandEvidence2026,investmentLandBasisTemplate2026,type InvestmentLandBasis2026,type CapitalAssetKind2026} from './pr-2026-capital-investment-land';
import type {CapitalShortTrade2026} from './pr-2026-capital-short';
import {changeIraConversionSourceExclusion2026,changeIraConversionBankRetentionMode2026,type IraConversionBankWithholding2026} from './pr-2026-ira-conversion-withholding';
import {directIraConversionProofTemplate2026,changeIraConversionWithholding2026,resetDirectIraConversionTransfer2026,type DirectIraConversionProof2026} from './pr-2026-ira-conversions';
import {iraBankElectionQuarterTemplate2026} from './pr-2026-ira-bank-election';
import type {IraElectionCategory2026} from './pr-2026-ira-pr-source-election';
import {inheritedOrdinaryReviewTemplate2026,iraPrSourceElectionProofTemplate2026,changeIraElectionCategory2026,type IraPrSourceElectionProof2026} from './pr-2026-ira-ordinary-withdrawals';
import {changeCapitalCarryoverScope2026,type CapitalCarryoverReview2026} from './pr-2026-capital-carryovers';
import {useState} from 'react';
import {ActionButton,Body,Card,SectionHeading} from '../../ui/components';
import {Choices,ErrorNotice,Field} from '../money/fields';
import {parseAmount} from '../../core/money';
import {userMessage} from '../../core/errors';
import {decimal} from '../tax/domain';
import type {TaxSnapshot} from '../tax/types';
import type {Closure} from './engine';
import type {ReviewedCase2026} from './pr-2026-reviewed-case';
import {capitalShortTemplate2026,iraOrdinaryInterestCreditTemplate2026,iraPenaltyAffidavitTemplate2026,iraPenaltyExceptionTemplate2026,iraEarlyPenaltyTemplate2026,iraHomeDispositionTemplate2026,arrayRowTemplate2026,businessTemplate2026,rentalReviewTemplate2026,propertyReviewTemplate2026,automobileReviewTemplate2026,pensionCostTemplate2026,emptyReviewedCase2026,marriedTemplate2026,optionalWorkingTemplate2026,unconfirmedMoney,zeroForeignCredits2026} from './pr-2026-case-templates';
import {importIraFacts2026} from './pr-2026-ira-import';
import {reviewLabels2026 as labels,covidHistoricalAdvice2026} from './pr-2026-review-labels';

type Value=null|undefined|string|number|boolean|Value[]|{[key:string]:Value};
type Obj={[key:string]:Value};
const obj=(v:Value):v is Obj=>!!v&&typeof v==='object'&&!Array.isArray(v);
const options=(...values:[string,string][])=>values;
const yes=options(['unknown','Pendiente'],['yes','Sí, comprobado'],['no','No']);
const actors=options(['a','Contribuyente'],['b','Cónyuge']);
const moneyKeys=new Set(['alternativeNet','alternativeForeignCredit','regularForeignCredit','ledgerAcquisition','qualifyingPensionTaxable']);
const boolKeys=new Set(['fullYearPrResident','onlySalaryOrQualifyingPension','eligible','eligibilityReviewed']);
const hidden=new Set(['residenceElectionDocumentVersion','purchaseDocumentVersion','basisDocumentVersion','originAccountVersion','destinationAccountVersion','benefitsDocumentVersion','electionDocumentVersion','deathDocumentVersion','beneficiaryDocumentVersion','schemaVersion','enabled','id','year','movementVersion','statementVersion','documentVersion','withdrawalVersion','contributionVersion','certificateLineId','valuationLineId']);
const residenceFieldPriority=(key:string)=>key==='residenceOwnershipMode'?0:key==='spouseReview'?1:2;
const title=(key:string)=>labels[key]??'Dato adicional pendiente de revisión';
const labelForRow=(path:string,index:number)=>`${title(path.split('.').at(-1)!)} · ${index+1}`;

function Fold({title:heading,children}:{title:string;children:React.ReactNode}){
 const [open,setOpen]=useState(false);
 return <><ActionButton secondary title={`${open?'Ocultar':'Revisar'} · ${heading}`} onPress={()=>setOpen(v=>!v)}/>{open?children:null}</>;
}
function MoneyFact({label,value,onChange}:{label:string;value:{cents:number;verified:boolean};onChange:(v:Value)=>void}){
 const [text,setText]=useState(value.verified||value.cents!==0?decimal(value.cents):''),[error,setError]=useState('');
 return <><Field label={`${label} (USD)`} decimal value={text} onChangeText={raw=>{
  setText(raw);setError('');if(!raw.trim()){onChange({cents:0,verified:false});return;}
  try{const cents=parseAmount(raw.replace(',','.'));if(cents<0)throw Error();onChange({cents,verified:false});}
  catch{onChange({...value,verified:false});setError('Usa un importe positivo o cero con hasta dos decimales.');}
 }}/><Choices label={`¿Comprobaste ${label.toLowerCase()}?`} value={value.verified?'yes':'unknown'} options={options(['unknown','Pendiente'],['yes','Sí, comprobado'])} onChange={v=>{if(error||!text.trim())return;onChange({...value,verified:v==='yes'});}}/><ErrorNotice message={error}/></>;
}
function enumOptions(key:string,path:string,parent:Obj):[string,string][]|undefined{
 if(key==='carryoverFilingScope')return options(['individual','Individual'],['ordinary-joint-same-spouses','Conjunta ordinaria · mismos cónyuges']);
 if(key==='taxTreatment')return options(['short-term','Corto plazo: no más de un año'],['long-term-15-or-normal','Largo plazo: comparar15% con tasas normales']);
 if(key==='existingIncomeBasis')return options(['pending','Pendiente'],['sale-proceeds','Se registró el efectivo de la venta'],['gain-only','Se registró únicamente la ganancia']);
 if(key==='electionCategory')return options(['pr-source-non-bank','Rendimientos de fuentePR · sin interés bancario'],['pr-public-retiree-non-bank','Pensionado de sistemaPR elegible · sin interés bancario'],['pr-bank-interest','Interés bancario elegible · elección10%']);
 if(key==='system'&&path.includes('.publicRetireeReview.'))return options(['pending','Seleccionar sistema certificado'],['pr-government-instrumentalities','Sistema de Retiro del GobiernoPR y sus instrumentalidades'],['pr-judiciary','Sistema de Retiro de la Judicatura'],['pr-teachers','Sistema de Retiro para Maestros']);
 if(key==='withdrawalAgeMode')return options(['age60-or-older','Propio titular ·60 años o más'],['own-pr-source-election10','Titular60+ · elecciónIRA10% documentada'],['beneficiary-age60-or-older','Beneficiario individual ·60 años o más · distribución ordinaria'],['early-ordinary-penalty-paid','Antes de60 · penalidad ordinaria ya retenida y remitida'],['early-documented-exception','Antes de60 · excepción documentada a la penalidad']);
 if(key==='interestTreatment')return options(['pending','Composición pendiente de comprobar'],['none-reviewed','Sin interés bancario elegible en este retiro'],['eligible-reviewed','Interés bancario elegible · revisión anual']);
 if(key==='sourceKind'&&parent.sourceKind==='eligible-bank-interest-preferential-election')return options(['eligible-bank-interest-preferential-election','Retención bancaria10% · elección preferencial documentada']);
 if(key==='sourceKind')return options(['other-pending','Otro origen · pendiente de validación'],['eligible-bank-interest-ordinary-election','Retención bancaria al10% · elegir tributación ordinaria'],['eligible-bank-interest-ordinary-no-withholding','Sin retención bancaria · tributa a tasas ordinarias']);
 if(key==='exceptionKind')return options(['disability','Incapacidad del titular'],['unemployment','Pérdida de empleo del titular'],['university','Estudios universitarios de dependiente directo'],['severe-illness','Tratamiento médico de familiar'],['computer','Computadora de dependiente'],['renewable-energy','Sistema renovable para residencia'],['residence-damage','Reparación por daño fortuito ·2025 en adelante'],['mortgage-hardship','Evitar ejecución o mora hipotecaria · pago directo'],['asume','DeudaASUME · pago directo']);
 if(key==='renewableEnergyType')return options(['unverified','Pendiente'],['solar','Solar'],['wind','Eólica'],['geothermal','Geotérmica'],['ocean-thermal','Océano-térmica'],['hydro','Hidroeléctrica'],['renewable-fuels','Combustibles renovables']);
 if(key==='hardshipReason')return options(['unverified','Pendiente'],['unemployment','Pérdida de empleo'],['substantial-income-reduction','Reducción sustancial verificable de ingresos']);
 if(key==='disabilityAuthority')return options(['unverified','Pendiente'],['state-insurance-fund','Fondo del Seguro del Estado'],['veterans-administration','Administración de Veteranos'],['social-security','Seguro Social'],['statutory-retirement-system','Sistema de retiro creado por ley']);
 if(key==='familyRelationship')return options(['unverified','Pendiente'],['consanguinity','Consanguinidad'],['affinity','Afinidad']);
 if(key==='purpose'&&path.startsWith('iraHomeDeferrals.'))return options(['purchase','Compra de primera residencia'],['construction','Construcción de primera residencia']);
 if(key==='ledgerBasis')return options(['already-taxable','El registro ya contiene salarios tributables'],['payroll-gross','El registro contiene bruto de nómina antes de exclusiones']);
 if(key==='statementGrossBasis')return options(['taxable-box11','La informativa registra el encasillado 11'],['payroll-gross','La informativa registra bruto de nómina']);
 if(key==='activity')return options(['salary','Salarios'],['pension','Pensión'],['ordinary-retirement','Distribuciones IRA revisadas'],['ordinary-capital','Ganancia de valores a corto plazo revisada'],['J','Manufactura · J'],['K','Venta de mercancía · K'],['L','Agricultura · L'],['M','Servicios · M'],['N','Alquiler · N']);
 if(key==='expenseTreatment')return options(['operating','Gasto operacional'],['inventory','Compra de inventario'],['capital','Adquisición de activo']);
 if(key==='status'||key==='filingStatus')return options(['individual','Individual'],['joint','Conjunta']);
 if(key==='accountType')return options(['pr_deductible','IRA deducible de Puerto Rico'],['pr_nondeductible','IRA no deducible de Puerto Rico'],['traditional','Tradicional federal (requiere coordinación)'],['roth','Roth (requiere coordinación)']);
 if(key==='role')return options(['principal','Residencia principal'],['second','Segunda residencia']);
 if(key==='industry')return options(['reseller','Reventa de mercancía'],['services','Servicios'],['manufacturing','Manufactura'],['agriculture','Agricultura']);
 if(key==='method')return 'opening' in parent?options(['FIFO','Primero en entrar, primero en salir'],['weighted-average','Promedio ponderado']):options(['straight-line','Línea recta'],['small-business-two-year','Elección de dos años'],['computer-immediate','Elección de computadora inmediata']);
 if(key==='classification')return options(['unknown','Pendiente'],['computer','Computadora'],['tools','Herramientas'],['furniture','Mobiliario'],['manufacturing10','Maquinaria · clase de 10 años'],['manufacturing15','Maquinaria · clase de 15 años'],['manufacturing20','Maquinaria · clase de 20 años'],['automobile','Automóvil ordinario · calendario documentado'],['residentialRental','Inmueble residencial de alquiler · 30 años'],['otherRealProperty','Otro inmueble depreciable · 35 años'],['land','Terreno (no depreciable)']);
 if(key==='residenceOwnershipMode'&&path.includes('principalResidenceReview'))return options(['sole','Propietario individual no casado'],['equal-spouses','Matrimonio · propietarios comunes iguales · conjunto ordinario']);
 if(key==='qualifyingSpouseId'&&path.includes('.spouseReview'))return options(['pending','Pendiente'],...actors);
 if(key==='capitalAssetKind'&&path.startsWith('capitalShort.trades.'))return options(['listed-security','Valor cotizado'],['pr-investment-land','Terreno de inversión en Puerto Rico · sin uso personal ni comercial'],['pr-principal-residence','Residencia principal · exclusión total hasta150,000USD · requisitos revisados']);
 if(key==='retentionMode'&&path.includes('bankWithholdingReview'))return options(['retained','La institución retuvo contribución'],['none','Sin retención · intereses cubiertos por la exclusión trimestral']);
 if(key==='withholdingTreatment'&&path.includes('conversionReview'))return options(['none','Sin retenciones ni comisiones'],['ordinary-bank-interest','Retención ordinaria de intereses bancarios · sin exclusión en origen'],['ordinary-bank-no-withholding','Intereses bancarios certificados · sin retención'],['pr-source-election10','Elección10% · rendimientos no bancarios de Puerto Rico'],['pr-public-retiree-election10','Elección10% · pensionado de sistema públicoPR elegible'],['pr-bank-election10','Elección10% · intereses bancarios elegibles certificados']);
 if(key==='mode'&&path.startsWith('qualifiedIraWithdrawals.'))return options(['own-age60','Propio titular ·60 años o más'],['individual-beneficiary-after-death','Beneficiario individual · después del fallecimiento']);
 if(key==='mode'&&path.startsWith('iraRollovers.'))return options(['indirect','Retiro y reinversión en efectivo'],['direct-qualified','Traspaso directo cualificado entre instituciones'],['direct-taxable-conversion','Conversión directa · deduciblePR a no deduciblePR'],['indirect-taxable-conversion','Conversión por retiro y reinversión · hasta60 días']);
 if(key==='program')return options(['other-reviewed','Otro crédito de la 482 · requisitos y límite revisados'],['earned-income','Crédito por trabajo · pendiente de regla 2026'],['senior-481.1','Personas de 65 años o más · Formulario 481.1'],['pension-481.1','Pensionados de bajos recursos · Formulario 481.1']);
 if(key==='source')return options(['unverified','Pendiente'],['pr-government','Gobierno de Puerto Rico'],['us-government','Gobierno de Estados Unidos'],['pr-qualified-employer-plan','Plan patronal cualificado en Puerto Rico']);
 if(key==='form')return options(['unknown','Pendiente'],['lifetime','Vitalicia'],['five-year-substantially-equal','Pagos sustancialmente iguales por cinco años'],['required-minimum','Distribución mínima requerida'],['lump-sum','Suma global (fuera del alcance ordinario)']);
 if(key==='student')return options(['self','Contribuyente'],['spouse','Cónyuge'],['dependent','Dependiente']);
 if(key==='owner')return options(['filer','Contribuyente'],['external-certified','Otra persona, con certificación de la institución']);
 if(key==='degree'&&path.includes('studentPrincipal'))return options(['bachelor','Bachillerato'],['postgraduate','Maestría o doctorado']);
 if(key==='kind'){
  if(path.includes('annualIra')||path.includes('.ira.contributions'))return options(['contribution','Aportación']);
  if(path.includes('credits'))return options(['nonrefundable','No reembolsable'],['refundable','Reembolsable']);
  if(path.includes('settlement')||path.includes('Settlement'))return options(['withholding','Retención'],['estimated','Pago estimado'],['extension','Pago con prórroga'],['prior-year-overpayment','Sobrepago anterior aplicado']);
  if(path.includes('married.incomes'))return options(['salary','Salario'],['ordinary-interest','Interés a tasa ordinaria'],['business','Ingreso de negocio'],['pension','Pensión'],['ordinary-retirement','Distribuciones IRA revisadas'],['ordinary-capital','Ganancia de valores a corto plazo revisada']);
  if(path.includes('priorLoss'))return options(['principal','Principal'],['secondary','Secundario']);
  if(path.includes('personalScheduleA'))return options(['mortgage-interest','Intereses hipotecarios'],['charitable-cash','Donativo en efectivo'],['student-interest','Intereses estudiantiles']);
  if(path.includes('casualtyReview'))return options(['principal-residence','Residencia principal'],['household','Bienes personales']);
  if(path.includes('plans'))return options(['pr-only','Cualificado solo en Puerto Rico'],['dual-qualified','Doble cualificación'],['federal-employer','Patrono federal (pendiente)'],['other','Otro (pendiente)']);
  if(path.includes('.accounts'))return options(['other','Sin cualificación confirmada'],['pr-educational','Cuenta educativa de Puerto Rico'],['mi-futuro','Mi Futuro']);
  if(path.includes('events'))return options(['cash-contribution','Aportación en efectivo'],['withdrawal','Retiro'],['rollover','Transferencia de otra cuenta']);
  if(path.includes('relations'))return options(['unverified','Pendiente'],['child','Hijo(a)'],['consanguinity','Consanguinidad'],['affinity','Afinidad']);
 }
 return undefined;
}
function claimKind(row:Obj,kind:string):Obj{
 const {id,movementId,movementVersion,documentId,documentVersion,amount,taxYear2026Reviewed,notClaimedElsewhereReviewed,paymentReferences}=row;
 const common={id,movementId,movementVersion,documentId,documentVersion,amount,taxYear2026Reviewed,notClaimedElsewhereReviewed,kind,...paymentReferences?{paymentReferences}:{}};
 if(kind==='charitable-cash')return {...common,recipientId:'',haciendaQualifiedAndPrServiceReviewed:false,cashGiftNoSpecialCreditReviewed:false};
 if(kind==='student-interest')return {...common,student:'self',universityExpensesAndRelationshipReviewed:false,interestOnlyReviewed:false};
 return {...common,property:{id:String(id)+'-residence',role:'principal',locatedInPr:false,personalUseDays:0,marketRentalDays:0},ordinaryBorrowerSecurityAndUseReviewed:false,noPointsOrSpecialLoanReviewed:false};
}

export function ReviewedCaseEditor2026({source,closure,onChange}:{source:TaxSnapshot;closure:Closure;onChange:(v:ReviewedCase2026)=>void}){
 const value=closure.review2026,active=value&&value.enabled!==false;
 const [error,setError]=useState('');
 const update=(v:Value)=>onChange(v as unknown as ReviewedCase2026);
 const root=value as unknown as Obj;
 function collect(key:string):[string,string][]{
  const found:[string,string][]=[];
  function walk(v:Value,path:string){if(Array.isArray(v)){v.forEach((row,i)=>{if(obj(row)&&typeof row.id==='string'&&path.endsWith(key))found.push([row.id,labelForRow(path,i)]);walk(row,path+'.'+i);});}else if(obj(v))Object.entries(v).forEach(([k,x])=>walk(x,path+'.'+k));}
  if(root)walk(root,'');return found.filter(([id],i,a)=>a.findIndex(([other])=>id===other)===i);
 }
 function refs(key:string,path:string):[string,string][]|undefined{
  if(key==='withholdingAdjustmentId'||key==='adjustmentId'&&(path.includes('.earlyPenaltyReview')||path.includes('.bankWithholdingReview')))return source.ira?.withdrawalAdjustments?.filter(a=>!a.reversed).map(a=>[a.id,`${source.ira!.accounts.find(v=>v.id===a.accountId)?.institution??'IRA'} · ${a.date} · USD ${decimal(-a.amountCents)}`])??[];
  if(key==='withdrawalId')return source.ira?.withdrawals.map(w=>[w.id,`${source.ira!.accounts.find(a=>a.id===w.accountId)?.institution??'IRA'} · ${w.date} · USD ${decimal(w.amountCents)}`])??[];
  if(key==='contributionId'){const mode=path.startsWith('iraRollovers.')?value?.iraRollovers?.[Number(path.split('.')[1])]?.mode:undefined,conversion=mode==='direct-taxable-conversion'||mode==='indirect-taxable-conversion';return source.ira?.contributions.filter(c=>!c.reversed&&(!conversion||source.ira?.accounts.some(a=>a.id===c.accountId&&a.type==='pr_nondeductible')&&(mode==='indirect-taxable-conversion'?!c.rolloverOriginAccountId:source.ira?.accounts.some(a=>a.id===c.rolloverOriginAccountId&&a.type==='pr_deductible')))).map(c=>[c.id,`${source.ira!.accounts.find(a=>a.id===c.accountId)?.institution??'IRA'} · ${c.date} · USD ${decimal(c.amountCents)}`])??[];}
  if(key==='statementId')return source.statements.filter(s=>['received','corrected'].includes(s.status)&&!source.statements.some(n=>n.supersedesId===s.id&&['received','corrected'].includes(n.status))).map(s=>[s.id,`${s.formType} · ${s.payer}`]);
  if(key==='residenceElectionDocumentId'||key==='purchaseDocumentId'||key==='basisDocumentId'||key==='benefitsDocumentId'||key==='electionDocumentId'||key==='deathDocumentId'||key==='beneficiaryDocumentId'||key==='documentId'||key==='evidenceId'||key==='deedDocumentId'||key==='purchaseOptionDocumentId'||key==='constructionContractDocumentId'||key==='constructionPaymentDocumentId'||key==='propertyTaxDocumentId'||key==='eligibilityDocumentId'||key==='detailDocumentId'||key==='balanceDocumentId'||key==='hardshipEvidenceDocumentId'||key==='refinancingDocumentId'||key==='purposeDocumentId'||key==='exclusionDocumentId')return source.documents.filter(d=>!d.deletedAt&&!source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)).map((d,i)=>[d.id,`${d.description||'Documento'} · ${i+1}`]);
  if(key==='existingIncomeMovementId')return [['','Sin ingreso financiero separado'],...source.movements.filter(m=>!m.deletedAt&&m.kind==='income').map(m=>[m.id,`${m.description} · ${m.date} · USD ${decimal(m.amountCents)}`] as [string,string])];
  if(key==='paymentMovementId')return source.movements.filter(m=>!m.deletedAt&&m.kind==='expense'&&m.useKind==='personal').map(m=>[m.id,`${m.description} · ${m.date} · USD ${decimal(m.amountCents)}`]);
  if(key==='movementId'||key==='acquisitionMovementId')return source.movements.filter(m=>!m.deletedAt).map(m=>[m.id,`${m.description} · ${m.date} · USD ${decimal(m.amountCents)}`]);
  if(key==='ownerId'&&path.startsWith('capitalShort.carryoverReview.'))return value?.capitalShort?.carryoverReview?.carryoverFilingScope==='ordinary-joint-same-spouses'?[['shared','Saldo fiscal conjunto documentado']]:[['a','Contribuyente']];
  if(key==='ownerId'&&path.startsWith('capitalShort.'))return status==='joint'?[...actors,['shared','Ganancial · ambos cónyuges']]:[['a','Contribuyente']];
  if(['taxpayerId','filerId','ownerId','claimantId','beneficiaryFilerId'].includes(key))return actors;
  if(key==='personId')return collect('persons');
  if(['businessId','principalId','incomeBusinessId'].includes(key))return collect('businesses');
  if(key==='claimId')return collect('claims');
  if(key==='beneficiaryId')return collect('beneficiaries');
  if(key==='accountId')return path.includes('annualIraCertificates')?(source.ira?.accounts.map(a=>[a.id,a.institution] as [string,string])??[]):collect('accounts');
  return undefined;
 }
 function editObject(parent:Obj,key:string,next:Value,path:string):Obj{
  if(key==='spouseReview'&&path.includes('principalResidenceReview')&&obj(next)&&(!obj(parent.spouseReview)||parent.spouseReview.qualifyingSpouseId!==next.qualifyingSpouseId))return changePrincipalResidenceQualifyingSpouse2026(parent as unknown as PrincipalResidenceReview2026,next.qualifyingSpouseId as 'pending'|'a'|'b') as unknown as Obj;
  if(key==='residenceOwnershipMode'&&path.includes('principalResidenceReview'))return changePrincipalResidenceOwnership2026(parent as unknown as PrincipalResidenceReview2026,next as 'sole'|'equal-spouses') as unknown as Obj;
  if(key==='capitalAssetKind'&&path.startsWith('capitalShort.trades.')&&next==='pr-principal-residence')return changePrincipalResidenceAsset2026(parent as unknown as CapitalShortTrade2026) as unknown as Obj;
  if(key==='capitalAssetKind'&&path.startsWith('capitalShort.trades.'))return changeCapitalAssetKind2026(parent as unknown as CapitalShortTrade2026,next as CapitalAssetKind2026) as unknown as Obj;
  if(key==='retentionMode'&&path.includes('bankWithholdingReview'))return changeIraConversionBankRetentionMode2026(parent as IraConversionBankWithholding2026,next as 'retained'|'none') as unknown as Obj;
  if(key==='certifiedExclusionAtSource'&&path.includes('bankWithholdingReview')&&obj(next))return changeIraConversionSourceExclusion2026(parent as IraConversionBankWithholding2026,next as unknown as {cents:number;verified:boolean}) as unknown as Obj;
  if(key==='withholdingTreatment'&&path.includes('conversionReview')){const row=value?.iraRollovers?.[Number(path.split('.')[1])];return changeIraConversionWithholding2026(parent as DirectIraConversionProof2026,next as 'none'|'ordinary-bank-interest'|'ordinary-bank-no-withholding'|'pr-source-election10'|'pr-public-retiree-election10'|'pr-bank-election10',row?.documentId??'',row?.documentVersion??0,row?.certificateLineId??'') as unknown as Obj;}
  if(key==='electionCategory'&&path.endsWith('.prSourceElectionReview'))return changeIraElectionCategory2026(parent as unknown as IraPrSourceElectionProof2026,next as IraElectionCategory2026) as unknown as Obj;
  if(key==='carryoverFilingScope'&&path==='capitalShort.carryoverReview')return changeCapitalCarryoverScope2026(parent as unknown as CapitalCarryoverReview2026,next as NonNullable<CapitalCarryoverReview2026['carryoverFilingScope']>) as unknown as Obj;
  if(key==='prSourceElectionReview'&&path.startsWith('ordinaryIraWithdrawals.')&&obj(next)){const bank=next.electionCategory==='pr-bank-interest';return {...parent,[key]:next,interestTreatment:bank?'eligible-reviewed':'none-reviewed',...bank?{interestCreditReview:{...obj(parent.interestCreditReview)?parent.interestCreditReview:iraOrdinaryInterestCreditTemplate2026() as unknown as Obj,sourceKind:'eligible-bank-interest-preferential-election',ordinaryReturnElectionAndCurrentYearInterestReviewed:false}}:{}};}
  if(key==='interestTreatment')return {...parent,[key]:next,...next==='eligible-reviewed'&&!obj(parent.interestCreditReview)?{interestCreditReview:iraOrdinaryInterestCreditTemplate2026() as unknown as Value}:{}};
  if(key==='exceptionKind')return iraPenaltyExceptionTemplate2026(String(next)) as unknown as Obj;
  if(key==='withdrawalAgeMode'){const {earlyPenaltyReview,penaltyExceptionReview,inheritedOrdinaryReview,prSourceElectionReview,...rest}=parent;const base={...rest,ownQualifiedPrDeductibleAccountReviewed:false,noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed:false};return next==='own-pr-source-election10'?{...base,[key]:next,ordinaryRateWithoutPreferentialElectionReviewed:false,ordinaryWithholdingNotPenaltyOrFinalTaxReviewed:false,interestTreatment:'none-reviewed',prSourceElectionReview:prSourceElectionReview??iraPrSourceElectionProofTemplate2026() as unknown as Value}:next==='beneficiary-age60-or-older'?{...base,[key]:next,inheritedOrdinaryReview:inheritedOrdinaryReview??inheritedOrdinaryReviewTemplate2026() as unknown as Value}: next==='early-ordinary-penalty-paid'?{...base,[key]:next,earlyPenaltyReview:earlyPenaltyReview??iraEarlyPenaltyTemplate2026() as unknown as Value}:next==='early-documented-exception'?{...base,[key]:next,penaltyExceptionReview:penaltyExceptionReview??iraPenaltyExceptionTemplate2026() as unknown as Value}:{...base,[key]:next};}
  if(key==='noDispositionThroughTaxYearEndReviewed'&&path.startsWith('iraHomeDeferrals.')){const {dispositionReview,...rest}=parent;return next===true?{...rest,[key]:true}:{...rest,[key]:false,dispositionReview:dispositionReview??iraHomeDispositionTemplate2026() as unknown as Value};}
  if(key==='purpose'&&path.startsWith('iraHomeDeferrals.')&&next==='construction')return {constructionContractDocumentId:'',constructionContractDocumentVersion:0,constructionPaymentDocumentId:'',constructionPaymentDocumentVersion:0,constructionContractCostsStagesSubmittedReviewed:false,principalResidenceConstructionReviewed:false,...parent,purpose:next};
  if(key==='kind'&&path.includes('personalScheduleA.claims'))return claimKind(parent,String(next));
  if(key==='activity'&&'inventory' in parent){const {rentalReview,...rest}=parent;return {...rest,activity:next,inventory:next==='K'?businessTemplate2026(String(parent.id),'K').inventory as unknown as Value:null,...next==='N'?{rentalReview:rentalReviewTemplate2026()}:{}};}
  if(key==='mode'&&path.startsWith('qualifiedIraWithdrawals.')){const result:Obj={...parent,mode:next};if(next==='individual-beneficiary-after-death')return {...result,deathDate:'',individualBeneficiaryAndDeathReviewed:false,noConversionOrSpecialPurposeReviewed:false};delete result.deathDate;delete result.individualBeneficiaryAndDeathReviewed;delete result.noConversionOrSpecialPurposeReviewed;return result;}
 if(key==='mode'&&path.startsWith('iraRollovers.')){const result:Obj={...parent,mode:next,withdrawalId:'',withdrawalVersion:0,contributionId:'',contributionVersion:0,sameOwnerQualifiedPrAccountsReviewed:false,completeGrossCashNoWithholdingOrSpecialEventReviewed:false};delete result.conversionReview;if(next==='direct-taxable-conversion'||next==='indirect-taxable-conversion'){delete result.directInstitutionTransferReviewed;delete result.noCashReceivedByOwnerReviewed;return {...result,birthAndDisbursementReviewed:false,institutionNamedDisbursementReviewed:false,conversionReview:directIraConversionProofTemplate2026() as unknown as Value};}if(next==='direct-qualified')return {...result,directInstitutionTransferReviewed:false,noCashReceivedByOwnerReviewed:false};delete result.directInstitutionTransferReviewed;delete result.noCashReceivedByOwnerReviewed;return result;}
  if(key==='costRecoveryMode'){const result={...parent};if(next==='ordinary')result.costRecoveryReview=pensionCostTemplate2026();else delete result.costRecoveryReview;return result;}
  if(['purchaseDocumentId','basisDocumentId','eligibilityDocumentId','residenceElectionDocumentId'].includes(key)&&path.includes('.principalResidenceReview'))return changePrincipalResidenceDocument2026(parent as unknown as PrincipalResidenceReview2026,key as 'purchaseDocumentId'|'basisDocumentId'|'eligibilityDocumentId'|'residenceElectionDocumentId',String(next),source.documents.find(d=>d.id===next)?.version??0) as unknown as Obj;
  if(['purchaseDocumentId','basisDocumentId'].includes(key)&&path.includes('.investmentLandReview'))return changeInvestmentLandDocument2026(parent as unknown as InvestmentLandBasis2026,key as 'purchaseDocumentId'|'basisDocumentId',String(next),source.documents.find(d=>d.id===next)?.version??0) as unknown as Obj;
  const result={...parent,[key]:next};
  if(path.startsWith('capitalShort.trades.')&&parent.capitalAssetKind==='pr-principal-residence'&&['documentId','assetRef','acquiredOn','soldOn'].includes(key)&&obj(parent.principalResidenceReview))result.principalResidenceReview=resetPrincipalResidenceEvidence2026(parent.principalResidenceReview as unknown as PrincipalResidenceReview2026) as unknown as Value;
  if(path.startsWith('capitalShort.trades.')&&parent.capitalAssetKind==='pr-investment-land'&&['documentId','assetRef','acquiredOn','soldOn'].includes(key)&&obj(parent.investmentLandReview))result.investmentLandReview=resetInvestmentLandEvidence2026(parent.investmentLandReview as unknown as InvestmentLandBasis2026) as unknown as Value;
  if(key==='classification'){delete result.propertyReview;delete result.automobileReview;if(next==='automobile')result.automobileReview=automobileReviewTemplate2026();if(next==='residentialRental'||next==='otherRealProperty')result.propertyReview=propertyReviewTemplate2026();}
  if(key==='originYear'&&path.includes('.priorLosses.')){if(next===2020)result.covid2020={pandemicOriginReviewed:false,noPre2020RemainingReviewed:false,carrybackAndLaterUseIncludedReviewed:false};else delete result.covid2020;}
  if(key==='withdrawalId')result.withdrawalVersion=source.ira?.withdrawals.find(w=>w.id===next)?.version??0;
  if(key==='contributionId')result.contributionVersion=source.ira?.contributions.find(c=>c.id===next)?.version??0;
  if(['documentId','certificateLineId'].includes(key)&&path.startsWith('iraRollovers.')&&!path.includes('conversionReview')&&obj(parent.conversionReview)){const proof=parent.conversionReview as DirectIraConversionProof2026;result.conversionReview=resetDirectIraConversionTransfer2026(proof,proof.originAccountVersion,proof.destinationAccountVersion) as unknown as Value;}
  if(['withdrawalId','contributionId'].includes(key)&&(parent.mode==='direct-taxable-conversion'||parent.mode==='indirect-taxable-conversion')){const contribution=source.ira?.contributions.find(c=>c.id===result.contributionId),withdrawal=source.ira?.withdrawals.find(w=>w.id===result.withdrawalId),origin=parent.mode==='direct-taxable-conversion'?contribution?.rolloverOriginAccountId:withdrawal?.accountId;result.birthAndDisbursementReviewed=false;result.institutionNamedDisbursementReviewed=false;result.conversionReview=resetDirectIraConversionTransfer2026((obj(parent.conversionReview)?parent.conversionReview:directIraConversionProofTemplate2026()) as DirectIraConversionProof2026,source.ira?.accounts.find(a=>a.id===origin)?.version??0,source.ira?.accounts.find(a=>a.id===contribution?.accountId)?.version??0) as unknown as Value;}

  if(key==='statementId')result.statementVersion=source.statements.find(s=>s.id===next)?.version??0;
  if(key==='constructionContractDocumentId')result.constructionContractDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='constructionPaymentDocumentId'||key==='propertyTaxDocumentId'||key==='eligibilityDocumentId'||key==='detailDocumentId'||key==='balanceDocumentId'||key==='hardshipEvidenceDocumentId'||key==='refinancingDocumentId'||key==='purposeDocumentId'||key==='exclusionDocumentId')result.constructionPaymentDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='purchaseOptionDocumentId')result.purchaseOptionDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='benefitsDocumentId')result.benefitsDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='electionDocumentId')result.electionDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='deathDocumentId')result.deathDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='beneficiaryDocumentId')result.beneficiaryDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='exclusionDocumentId')result.exclusionDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='paymentMovementId')result.paymentMovementVersion=source.movements.find(m=>m.id===next)?.version??0;
  for(const [field,versionField]of [['balanceDocumentId','balanceDocumentVersion'],['hardshipEvidenceDocumentId','hardshipEvidenceDocumentVersion'],['refinancingDocumentId','refinancingDocumentVersion'],['purposeDocumentId','purposeDocumentVersion']])if(key===field)result[versionField]=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='eligibilityDocumentId')result.eligibilityDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='detailDocumentId')result.detailDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='propertyTaxDocumentId')result.propertyTaxDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='deedDocumentId')result.deedDocumentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='documentId'||key==='evidenceId')result.documentVersion=source.documents.find(d=>d.id===next)?.version??0;
  if(key==='existingIncomeMovementId')result.existingIncomeMovementVersion=source.movements.find(m=>m.id===next)?.version??0;
  if(key==='movementId'||key==='acquisitionMovementId')result.movementVersion=source.movements.find(m=>m.id===next)?.version??0;
  return result;
 }
 function render(input:Value,key:string,path:string,change:(v:Value)=>void,parent:Obj={}):React.ReactNode{
  const v:Value=obj(input)?{...input,...key==='principalResidenceReview'?{residenceOwnershipMode:'sole',...input,...input.residenceOwnershipMode==='equal-spouses'&&!obj(input.spouseReview)?{spouseReview:principalResidenceSpouseTemplate2026() as unknown as Value}:{}}:{},...key==='bankWithholdingReview'?{certifiedExclusionAtSource:{cents:0,verified:input.noFeesAndNoExclusionAtSourceReviewed===true},noFeesReviewed:false,...input,...obj(input.certifiedExclusionAtSource)&&typeof input.certifiedExclusionAtSource.cents==='number'&&input.certifiedExclusionAtSource.cents>0&&!obj(input.bankQuarterReview)?{bankQuarterReview:iraBankElectionQuarterTemplate2026() as unknown as Value}:{}}:{},...key==='interestCreditReview'&&path.startsWith('ordinaryIraWithdrawals.')&&value?.ordinaryIraWithdrawals?.[Number(path.split('.')[1])]?.withdrawalAgeMode!=='own-pr-source-election10'&&obj(input.certifiedAnnualExclusionAtSource)&&typeof input.certifiedAnnualExclusionAtSource.cents==='number'&&input.certifiedAnnualExclusionAtSource.cents>0&&!obj(input.bankQuarterReview)?{bankQuarterReview:iraBankElectionQuarterTemplate2026() as unknown as Value}:{},...key==='conversionReview'?{withholdingTreatment:obj(input.bankWithholdingReview)?input.bankWithholdingReview.retentionMode==='none'?'ordinary-bank-no-withholding':'ordinary-bank-interest':'none',...input}:{},...key==='prSourceElectionReview'&&path.startsWith('ordinaryIraWithdrawals.')?{electionCategory:'pr-source-non-bank',bankOnlyDistributionReviewed:false,...input,...input.electionCategory==='pr-bank-interest'&&obj(parent.interestCreditReview)&&obj(parent.interestCreditReview.certifiedAnnualExclusionAtSource)&&typeof parent.interestCreditReview.certifiedAnnualExclusionAtSource.cents==='number'&&parent.interestCreditReview.certifiedAnnualExclusionAtSource.cents>0&&!obj(input.bankQuarterReview)?{bankQuarterReview:iraBankElectionQuarterTemplate2026() as unknown as Value}:{}}:{},...key==='carryoverReview'&&path==='capitalShort.carryoverReview'?{carryoverFilingScope:'individual',sameSpousesAndOrdinaryJointReturnsReviewed:false,...input}:{},...key==='interestCreditReview'&&path.startsWith('ordinaryIraWithdrawals.')?{annualExclusionAllocation:unconfirmedMoney(),accountBasisExcludesAnnualBankExclusionReviewed:false,...!('certifiedAnnualExclusionAtSource' in input)?{certifiedAnnualExclusionAtSource:input.sourceKind==='eligible-bank-interest-ordinary-election'&&obj(input.certifiedEligibleTaxableInterest)&&input.certifiedEligibleTaxableInterest.verified===true&&typeof input.certifiedEligibleTaxableInterest.cents==='number'&&obj(parent.certifiedWithheld)&&parent.certifiedWithheld.verified===true&&typeof parent.certifiedWithheld.cents==='number'&&Number.isSafeInteger(parent.certifiedWithheld.cents)&&Number.isSafeInteger(input.certifiedEligibleTaxableInterest.cents)&&BigInt(parent.certifiedWithheld.cents)*10n===BigInt(input.certifiedEligibleTaxableInterest.cents)?{cents:0,verified:true}:unconfirmedMoney()}:{} ,...input}:{},...key==='row'&&path.startsWith('ordinaryIraWithdrawals.')&&!('interestTreatment' in input)?{interestTreatment:obj(input.interestCreditReview)&&input.interestCreditReview.sourceKind==='eligible-bank-interest-ordinary-election'?'eligible-reviewed':'pending'}:{},...key==='row'&&path.startsWith('ordinaryIraWithdrawals.')&&!('interestCreditReview' in input)?{interestCreditReview:iraOrdinaryInterestCreditTemplate2026() as unknown as Value}:{},...key==='row'&&path.startsWith('ordinaryIraWithdrawals.')&&!('withdrawalAgeMode' in input)?{withdrawalAgeMode:'age60-or-older'}:{},...key==='row'&&path.startsWith('ordinaryIraWithdrawals.')&&!('withholdingAdjustmentId' in input)?{withholdingAdjustmentId:'',ordinaryWithholdingNotPenaltyOrFinalTaxReviewed:false}:{},...key==='row'&&path.startsWith('iraHomeDeferrals.')?{birthDate:typeof input.birthDate==='string'?input.birthDate:'',penaltyAffidavit:obj(input.penaltyAffidavit)?input.penaltyAffidavit:iraPenaltyAffidavitTemplate2026() as unknown as Value,purpose:typeof input.purpose==='string'?input.purpose:'purchase',...input.noDispositionThroughTaxYearEndReviewed===false&&!obj(input.dispositionReview)?{dispositionReview:iraHomeDispositionTemplate2026() as unknown as Value}:{},...!('certifiedTaxable' in input)?{certifiedTaxable:unconfirmedMoney(),distributionBasisAllocationReviewed:false,noConversionInheritanceOrOtherSpecialEventReviewed:input.zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed===true}:{}}:{},...key==='row'&&path.startsWith('ordinaryIraWithdrawals.')&&!('certifiedTaxable' in input)?{certifiedTaxable:unconfirmedMoney(),distributionBasisAllocationReviewed:false}:{},...key==='row'&&path.startsWith('qualifiedIraWithdrawals.')&&!('mode' in input)?{mode:'own-age60'}:{},...key==='row'&&path.startsWith('iraRollovers.')?{...!('mode' in input)?{mode:'indirect'}:{},...!('birthDate' in input)?{birthDate:'',birthAndDisbursementReviewed:false,institutionNamedDisbursementReviewed:false}:{}}:{},...'annualActualCashContributions' in input&&!('rolloversExcludedReviewed' in input)?{rolloversExcludedReviewed:false}:{},...'eligibilityAndLimitReviewed' in input&&!('program' in input)?{program:'other-reviewed'}:{},...'inventory' in input&&input.activity==='N'&&!obj(input.rentalReview)?{rentalReview:rentalReviewTemplate2026()}:{},...input.classification==='automobile'&&!obj(input.automobileReview)?{automobileReview:automobileReviewTemplate2026()}:{},...['residentialRental','otherRealProperty'].includes(String(input.classification))&&!obj(input.propertyReview)?{propertyReview:propertyReviewTemplate2026()}:{}}:input;
  if(path==='capitalShort.ordinaryInvestmentAssetsOutsideRetirementAndBusinessReviewed'&&!value?.capitalShort?.trades.some(r=>r.capitalAssetKind==='pr-investment-land'||r.capitalAssetKind==='pr-principal-residence'))return null;
  if(path==='capitalShort.listedInvestmentsOutsideRetirementAndBusinessReviewed'&&value?.capitalShort?.trades.some(r=>r.capitalAssetKind==='pr-investment-land'||r.capitalAssetKind==='pr-principal-residence'))return null;
  if(path.includes('.principalResidenceReview')&&(key==='spouseReview'&&parent.residenceOwnershipMode!=='equal-spouses'||key==='soleIndividualOwnerNotMarriedReviewed'&&parent.residenceOwnershipMode==='equal-spouses'))return null;
  if(path.startsWith('capitalShort.trades.')&&(key==='investmentLandReview'&&parent.capitalAssetKind!=='pr-investment-land'||key==='principalResidenceReview'&&parent.capitalAssetKind!=='pr-principal-residence'||key==='brokerDatesAdjustedBasisGrossAndFeesReviewed'&&['pr-investment-land','pr-principal-residence'].includes(String(parent.capitalAssetKind))))return null;
  if(path.startsWith('capitalShort.carryoverReview.')){const joint=(value?.capitalShort?.carryoverReview?.carryoverFilingScope??'individual')==='ordinary-joint-same-spouses';if(key==='sameSpousesAndOrdinaryJointReturnsReviewed'&&!joint||key==='sameOrdinaryJointBalanceAndSpousesReviewed'&&!joint||key==='sameIndividualTaxpayerAndPrRuleReviewed'&&joint)return null;}
  if(path==='capitalShort.lossEligibilityAndNoWashSalesOrCarryoversReviewed'&&parent.currentYearLossNettingReviewed!==true)return null;
  if(path.startsWith('capitalShort.')&&key==='existingIncomeBasis'&&!parent.existingIncomeMovementId)return null;
  if(key==='bankQuarterReview'&&path.startsWith('ordinaryIraWithdrawals.')){const atSource=value?.ordinaryIraWithdrawals?.[Number(path.split('.')[1])]?.interestCreditReview?.certifiedAnnualExclusionAtSource;if(!atSource||atSource.cents===0)return null;}
  if(path.startsWith('ordinaryIraWithdrawals.')&&path.includes('.prSourceElectionReview.')){const publicRetiree=parent.electionCategory==='pr-public-retiree-non-bank';if(key==='publicRetireeReview'&&!publicRetiree||key==='institutionCertifiedPrSourceNonBankEarningsReviewed'&&parent.electionCategory!=='pr-source-non-bank'||['bankOnlyDistributionReviewed','bankQuarterReview'].includes(key)&&parent.electionCategory!=='pr-bank-interest')return null;}
  if(path.startsWith('ordinaryIraWithdrawals.')&&key==='prSourceElectionReview'&&parent.withdrawalAgeMode!=='own-pr-source-election10')return null;
  if(path.startsWith('ordinaryIraWithdrawals.')&&parent.withdrawalAgeMode==='own-pr-source-election10'&&['ordinaryRateWithoutPreferentialElectionReviewed','noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed','ordinaryWithholdingNotPenaltyOrFinalTaxReviewed','interestTreatment',...obj(parent.prSourceElectionReview)&&parent.prSourceElectionReview.electionCategory==='pr-bank-interest'?[]:['interestCreditReview']].includes(key))return null;
  if(path.startsWith('ordinaryIraWithdrawals.')&&['ownQualifiedPrDeductibleAccountReviewed','noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed'].includes(key)&&parent.withdrawalAgeMode==='beneficiary-age60-or-older')return null;
  if(path.startsWith('ordinaryIraWithdrawals.')&&key==='inheritedOrdinaryReview'&&parent.withdrawalAgeMode!=='beneficiary-age60-or-older')return null;
  if(path.includes('.interestCreditReview.')&&key==='ordinaryReturnElectionAndCurrentYearInterestReviewed'&&parent.sourceKind==='eligible-bank-interest-preferential-election')return null;
  if(path.startsWith('ordinaryIraWithdrawals.')&&key==='interestCreditReview'&&parent.interestTreatment!=='eligible-reviewed')return null;
  if(path.startsWith('ordinaryIraWithdrawals.')&&key==='accountBasisExcludesAnnualBankExclusionReviewed'){const row=value?.ordinaryIraWithdrawals?.[Number(path.split('.')[1])];if(row?.certifiedExemptBasis.verified&&row.certifiedExemptBasis.cents===0)return null;}
  if(path.startsWith('ordinaryIraWithdrawals.')&&key==='annualExclusionAllocation'){const index=Number(path.split('.')[1]),row=value?.ordinaryIraWithdrawals?.[index],group=value?.ordinaryIraWithdrawals?.filter(r=>r.taxpayerId===row?.taxpayerId&&(r.interestTreatment??(r.interestCreditReview?.sourceKind==='eligible-bank-interest-ordinary-election'?'eligible-reviewed':'pending'))==='eligible-reviewed')??[],outside=row?.interestCreditReview?.certifiedAnnualExclusionAppliedElsewhere;if(group.length<=1||outside?.verified&&(outside.cents>=10000||group.every(r=>r.interestCreditReview?.certifiedEligibleTaxableInterest.verified)&&group.reduce((n,r)=>n+(r.interestCreditReview?.certifiedEligibleTaxableInterest.cents??0),0)<=10000-outside.cents))return null;}
  if(path.startsWith('ordinaryIraWithdrawals.')&&['withholdingAdjustmentId','ordinaryWithholdingNotPenaltyOrFinalTaxReviewed'].includes(key)&&obj(parent.certifiedWithheld)&&parent.certifiedWithheld.cents===0)return null;
  if(path.startsWith('iraHomeDeferrals.')){
   if(key==='penaltyAffidavit'&&typeof parent.birthDate==='string'){const w=source.ira?.withdrawals.find(w=>w.id===parent.withdrawalId),birth=parent.birthDate;if(w&&/^\d{4}-\d{2}-\d{2}$/.test(birth)){const age=Number(w.date.slice(0,4))-Number(birth.slice(0,4))-(w.date.slice(5)<birth.slice(5)?1:0);if(age>=60)return null;}}
   if(key==='dispositionReview'&&parent.noDispositionThroughTaxYearEndReviewed===true)return null;
   if(key==='zeroExemptBasisAndNoConversionInheritanceOrOtherSpecialEventReviewed')return null;
   if(parent.purpose==='construction'&&['deedDocumentId','purchaseOptionDocumentId','principalResidencePurchaseReviewed','optionContractSubmittedToTrusteeReviewed','deedPricePortionAndIraAccountReferenceReviewed'].includes(key))return null;
   if(parent.purpose!=='construction'&&['constructionContractDocumentId','constructionPaymentDocumentId','constructionContractCostsStagesSubmittedReviewed','principalResidenceConstructionReviewed'].includes(key))return null;
  }
  if(path.includes('.penaltyExceptionReview')&&['refinancingDocumentId','refinancingDocumentVersion'].includes(key)&&parent.refinancing===false)return null;
  if(['exclusionDocumentVersion','paymentMovementVersion','balanceDocumentVersion','hardshipEvidenceDocumentVersion','refinancingDocumentVersion','purposeDocumentVersion','eligibilityDocumentVersion','detailDocumentVersion','propertyTaxDocumentVersion','constructionContractDocumentVersion','constructionPaymentDocumentVersion','existingIncomeMovementVersion','deedDocumentVersion','purchaseOptionDocumentVersion'].includes(key))return null;
  if(hidden.has(key)&&!(key==='certificateLineId'&&(path.startsWith('capitalShort.')||path.includes('.priorLosses.')||path.includes('.automobileReview.')||path.includes('.costRecoveryReview.')||(path.startsWith('iraRollovers.')||path.startsWith('qualifiedIraWithdrawals.')||path.startsWith('ordinaryIraWithdrawals.')||path.startsWith('iraHomeDeferrals.')))))return null;
  if(key==='covid2020'&&path.includes('.priorLosses.'))return null;
  if(key==='ordinaryNoSpecialReliefReviewed'&&path.includes('.priorLosses.')&&parent.originYear===2020)return null;
  const label=title(key),reference=refs(key,path);
  if(key==='filers'&&Array.isArray(v)&&v.every(x=>typeof x==='string'))return null;
  if(key==='mode'&&!path.startsWith('iraRollovers.')&&!path.startsWith('qualifiedIraWithdrawals.'))return null;
  if(parent.mode==='individual-beneficiary-after-death'&&['birthDate','ownQualifiedPrNondeductibleAccountReviewed','noConversionInheritanceOrSpecialPurposeReviewed'].includes(key))return null;
  if(path.includes('bankWithholdingReview')&&['noFeesAndNoExclusionAtSourceReviewed','noFeesReviewed','bankQuarterReview'].includes(key)){const positive=obj(parent.certifiedExclusionAtSource)&&typeof parent.certifiedExclusionAtSource.cents==='number'&&parent.certifiedExclusionAtSource.cents>0;if(positive?key==='noFeesAndNoExclusionAtSourceReviewed':key!=='noFeesAndNoExclusionAtSourceReviewed')return null;}
  if(path.includes('bankWithholdingReview')&&(key==='taxTreatment'||key==='bankElectionReview'&&parent.taxTreatment!=='preferential'||parent.taxTreatment==='preferential'&&['ordinaryReturnElectionAndCurrentYearInterestReviewed','retainedAndRemittedNotPenaltyOrFinalTaxReviewed'].includes(key)))return null;
  if(key==='preferentialTaxRetainedAndRemittedByTrusteeReviewed'&&path.includes('bankElectionReview')&&value?.iraRollovers?.[Number(path.split('.')[1])]?.conversionReview?.bankWithholdingReview?.retentionMode==='none')return null;
  if(key==='retentionMode'&&path.includes('bankWithholdingReview')&&parent.taxTreatment!=='preferential')return null;
  if(path.includes('bankWithholdingReview')&&(parent.retentionMode==='none'?['adjustmentId','retainedAndRemittedNotPenaltyOrFinalTaxReviewed'].includes(key):key==='certifiedNoWithholdingReviewed'))return null;
  if(path.includes('conversionReview.prSourceElectionReview')){if(key==='electionCategory'||key==='publicRetireeReview'&&parent.electionCategory!=='pr-public-retiree-non-bank'||key==='institutionCertifiedPrSourceNonBankEarningsReviewed'&&parent.electionCategory==='pr-public-retiree-non-bank')return null;}
  if(key==='prSourceElectionReview'&&path.includes('conversionReview')&&!['pr-source-election10','pr-public-retiree-election10'].includes(String(parent.withholdingTreatment)))return null;
  if(key==='ordinaryIncomeWithoutPreferentialElectionReviewed'&&path.includes('conversionReview')&&['pr-source-election10','pr-public-retiree-election10','pr-bank-election10'].includes(String(parent.withholdingTreatment)))return null;
  if(key==='bankWithholdingReview'&&path.includes('conversionReview')&&!['ordinary-bank-interest','ordinary-bank-no-withholding','pr-bank-election10'].includes(String(parent.withholdingTreatment)))return null;
  if(key==='noSourceWithholdingOrFeesReviewed'&&path.includes('conversionReview')&&['ordinary-bank-interest','ordinary-bank-no-withholding','pr-source-election10','pr-public-retiree-election10','pr-bank-election10'].includes(String(parent.withholdingTreatment)))return null;
  if(key==='conversionReview'&&parent.mode!=='direct-taxable-conversion'&&parent.mode!=='indirect-taxable-conversion')return null;
  if(parent.mode==='indirect-taxable-conversion'&&['birthDate','birthAndDisbursementReviewed','institutionNamedDisbursementReviewed','sameOwnerQualifiedPrAccountsReviewed','completeGrossCashNoWithholdingOrSpecialEventReviewed','noOtherRolloverInPriorYearReviewed','directInstitutionTransferReviewed','noCashReceivedByOwnerReviewed'].includes(key))return null;
  if(key==='directInstitutionsAndNoCashReceivedReviewed'&&path.includes('conversionReview')&&value?.iraRollovers?.[Number(path.split('.')[1])]?.mode==='indirect-taxable-conversion')return null;
  if(parent.mode==='direct-taxable-conversion'&&['sameOwnerQualifiedPrAccountsReviewed','completeGrossCashNoWithholdingOrSpecialEventReviewed','noOtherRolloverInPriorYearReviewed','directInstitutionTransferReviewed','noCashReceivedByOwnerReviewed','withdrawalId','birthDate','birthAndDisbursementReviewed','institutionNamedDisbursementReviewed'].includes(key))return null;
  if(['withdrawalId','birthDate','birthAndDisbursementReviewed','institutionNamedDisbursementReviewed','noOtherRolloverInPriorYearReviewed'].includes(key)&&parent.mode==='direct-qualified')return null;
  if(reference)return <Choices label={label} value={typeof v==='string'?v:''} options={options(['','Pendiente'],...reference)} onChange={n=>change(n||null)}/>;
  if(obj(v)&&typeof v.cents==='number'&&typeof v.verified==='boolean')return <MoneyFact label={label} value={{cents:v.cents,verified:v.verified}} onChange={change}/>;
  if(key==='lastQualifyingWithdrawalDate')return <Field label={label} value={typeof v==='string'?v:''} maxLength={10} onChangeText={n=>change(n||null)}/>;
  if(v===null||v===undefined){
   if(moneyKeys.has(key))return <><Body>{label}: pendiente.</Body><ActionButton secondary title={`Indicar · ${label}`} onPress={()=>change(unconfirmedMoney())}/></>;
   if(boolKeys.has(key))return <Choices label={label} value="unknown" options={yes} onChange={n=>change(n==='unknown'?null:n==='yes')}/>;
   if(['fullDependents','sharedDependents','qualifyingVeterans'].includes(key))return <Field label={label} value="" onChangeText={n=>change(/^\d{1,3}$/.test(n)?Number(n):null)}/>;
   return <Body muted>{label}: no aplica o pendiente de datos adicionales.</Body>;
  }
  if(typeof v==='boolean')return <Choices label={label} value={v?'yes':'no'} options={yes} onChange={n=>change(n==='yes')}/>;
  if(typeof v==='number')return <Field label={label} value={v<0?'':String(v)} onChangeText={n=>{if(/^\d{1,9}$/.test(n))change(Number(n));else if(!n)change(-1);}}/>;
  if(typeof v==='string'){
   const choices=enumOptions(key,path,parent);
   if(choices)return <Choices label={label} value={v} options={choices} onChange={change}/>;
   return <Field label={label} value={v} maxLength={500} onChangeText={change}/>;
  }
  if(Array.isArray(v))return <Fold title={label}>
   {!v.length?<Body muted>No hay elementos registrados en esta revisión.</Body>:null}
   {v.map((row,i)=><Fold key={obj(row)&&typeof row.id==='string'&&row.id?row.id:i} title={labelForRow(path,i)}>
    {render(path==='capitalShort.trades'&&obj(row)?{capitalAssetKind:'listed-security',...row.capitalAssetKind==='pr-principal-residence'&&!obj(row.principalResidenceReview)?{principalResidenceReview:principalResidenceTemplate2026() as unknown as Value}:{},...row.capitalAssetKind==='pr-investment-land'&&!obj(row.investmentLandReview)?{investmentLandReview:investmentLandBasisTemplate2026() as unknown as Value}:{},taxTreatment:'short-term',...row}:path==='capitalShort.carryoverReview.carryoverOrigins'&&obj(row)?{sameOrdinaryJointBalanceAndSpousesReviewed:false,...row}:row,key==='filerBirthDates'?'birthDate':key==='priorYearsUsed'?'originYear':'row',path+'.'+i,n=>change(v.map((old,j)=>j===i?n:old)))}
    <ActionButton secondary title="Quitar de esta revisión" onPress={()=>change(v.filter((_,j)=>i!==j))}/>
   </Fold>)}
   {key!=='priorLosses'&&key!=='contributions'&&key!=='assignments'&&key!=='incomeYears'&&arrayRowTemplate2026(path,'new')!==undefined||key==='annualIraCertificates'||key==='businesses'&&path.includes('CompensationReview')||key==='people'&&path.includes('employerPlanReview')?<ActionButton secondary title={`Añadir · ${label}`} onPress={()=>{
    const prefix='revision-'+Date.now().toString(36)+'-'+v.length;
    const next=key==='people'&&path.includes('employerPlanReview')?{taxpayerId:'',ordinaryNonFederalScopeReviewed:false,plans:[]}:key==='annualIraCertificates'?{id:prefix,accountId:'',taxpayerId:'',year:2026,documentId:'',documentVersion:0,certificateLineId:prefix,annualActualCashContributions:unconfirmedMoney(),institutionTaxYearCashAndReturnsReviewed:false,notOpeningBalanceOrEarningsReviewed:false,notAlreadyExcludedFromTaxableWagesReviewed:false,rolloversExcludedReviewed:false}:key==='businesses'&&path.includes('CompensationReview')?{businessId:'',taxpayerId:'',documentId:'',documentVersion:0,certificateLineId:prefix,professionOrOccupationAndTaxYearReviewed:false,capitalRentAndExemptIncomeExcludedReviewed:false,eligibleAdjustedProfit:unconfirmedMoney()}:arrayRowTemplate2026(path,prefix);
    if(next!==undefined)change([...v,next as Value]);
   }}/> : null}
  </Fold>;
  return <>{key==='row'&&path.startsWith('ordinaryIraWithdrawals.')&&obj(v.certifiedWithheld)&&typeof v.certifiedWithheld.cents==='number'&&v.certifiedWithheld.cents>0?<Body>Selecciona el retiro por el efectivo neto recibido y el ajuste de retención ya registrado en la IRA. El efectivo neto, la retención ordinaria y, cuando corresponda, la penalidad ya remitida deben conciliar con el bruto del comprobante. Esta revisión no mueve dinero.</Body>:null}{key==='row'&&path.includes('.pensions.persons.')?<Choices label="Recuperación del costo de la pensión" value={obj(v.costRecoveryReview)?'ordinary':'none'} options={options(['none','Sin recuperación del costo en esta revisión'],['ordinary','Pensión vitalicia ordinaria · revisar costo'])} onChange={n=>change(editObject(v,'costRecoveryMode',n,path))}/>:null}{typeof v.year==='number'?<Body>Año contributivo: {v.year}</Body>:null}{/\.taxpayers\.\d+$/.test(path)?<Choices label="Titular de IRA" value={String(v.id??'')} options={options(['','Pendiente'],...actors)} onChange={id=>change({...v,id})}/>:null}{typeof v.id==='string'&&['a','b'].includes(v.id)?<Body>{v.id==='a'?'Contribuyente':'Cónyuge'}</Body>:null}{Object.entries(v).sort(([a],[b])=>key==='principalResidenceReview'?residenceFieldPriority(a)-residenceFieldPriority(b):0).map(([k,x])=>{
   if(path.includes('deductions.ira.contributions')&&['cents','verified','kind','accountType'].includes(k))return k==='cents'?<Body key={k}>Aportación conciliada: USD {decimal(Number(x))}</Body>:null;
   return <FragmentField key={k}>{render(x,k,path+'.'+k,n=>change(editObject(v,k,n,path)),v)}</FragmentField>;
  })}
   {path.includes('.priorLosses.')&&key==='row'&&v.originYear===2020?<><Body>{covidHistoricalAdvice2026}</Body><Fold title={title('covid2020')}>{Object.entries(obj(v.covid2020)?v.covid2020:{pandemicOriginReviewed:false,noPre2020RemainingReviewed:false,carrybackAndLaterUseIncludedReviewed:false}).map(([k,x])=><FragmentField key={k}>{render(x,k,path+'.covid2020.'+k,n=>change({...v,covid2020:{...obj(v.covid2020)?v.covid2020:{},[k]:n}}),v)}</FragmentField>)}</Fold></>:null}
   {path==='working.deductions.ira'&&!v.jointReview&&status==='joint'?<ActionButton secondary title="Revisar coordinación IRA conjunta" onPress={()=>change({...v,jointReview:{year:2026,spousesAndOrdinaryJointReturnReviewed:false,completeContributionsAndEligibleIncomeReviewed:false,noQualifiedOrFederalEmployerPlanCoordinationNeededReviewed:false,combinedEligibleEarnedIncome:unconfirmedMoney()}})}/>:null}
   {path==='working.deductions.ira'&&!v.employerPlanReview?<ActionButton secondary title="Revisar planes patronales" onPress={()=>change({...v,employerPlanReview:{year:2026,completeAllPlansAndPayrollReviewed:false,people:[]}})}/>:null}
   {path==='married'&&!v.iraCompensationReview?<ActionButton secondary title="Revisar remuneración de negocio por cónyuge" onPress={()=>change({...v,iraCompensationReview:{year:2026,completeSourcesAndAdjustmentsReviewed:false,businesses:[]}})}/>:null}
   {path==='working.deductions.ira.jointReview'&&!v.allocation?<ActionButton secondary title="Revisar distribución del límite compartido" onPress={()=>change({...v,allocation:[]})}/>:null}
   {path.includes('personalScheduleA.claims')&&'amount' in v&&'movementId' in v&&!v.paymentReferences?<ActionButton secondary title="Vincular otros pagos de la certificación anual" onPress={()=>change({...v,paymentReferences:[]})}/>:null}
   {'inventory' in v?<ActionButton secondary title={v.priorLosses?'Revisar otro año de pérdida':'Revisar pérdidas de años anteriores'} onPress={()=>{
    const id='perdida-'+Date.now().toString(36)+'-'+(Array.isArray(v.priorLosses)?v.priorLosses.length:0),row=arrayRowTemplate2026('priorLosses',id) as Obj;
    const {priorLoss,...rest}=v;
    const rows=Array.isArray(v.priorLosses)?v.priorLosses:obj(priorLoss)?[{...row,...Object.fromEntries(Object.entries(priorLoss).filter(([key])=>key!=='reviewedNetBasis')),documentId:'',documentVersion:0,interveningYearsAndAdjustmentsReviewed:false,ordinaryNoSpecialReliefReviewed:false}]:[];
    change({...rest,priorLosses:obj(priorLoss)&&!v.priorLosses?rows:[...rows,{...row,businessId:v.id,incomeBusinessId:v.id,kind:'principal'}]});
   }}/>:null}
  </>;
 }
 function enable(){onChange({...value??emptyReviewedCase2026(source,closure),enabled:true});}
 const status=value?.working.deductions.exemptions.status??'individual';
 return <Card>
  <SectionHeading title="Ingresos y anejos de Puerto Rico · 2026" onSurface/>
  <Body>Revisa tus registros y comprobantes en la misma entrevista. Un campo pendiente no equivale a cero. Esta revisión no registra movimientos ni envía una planilla a Hacienda.</Body>
  <Choices label="Cálculo que deseas revisar" value={active?'reviewed':'salary'} options={options(['salary','Estimación salarial sencilla'],['reviewed','Ingresos, deducciones y anejos'])} onChange={n=>n==='reviewed'?enable():value?onChange({...value,enabled:false}):undefined}/>
  {active?<>
   <Choices label="Modalidad de revisión" value={value.married?.mode??status} options={options(['individual','Individual'],['joint','Conjunta ordinaria'],['optional-joint','Conjunta con cómputo opcional'],['separate','Casados que rinden por separado'])} onChange={n=>{
    const exemptions={...value.working.deductions.exemptions,status:n==='individual'?'individual' as const:'joint' as const,eligibilityReviewed:false};
    onChange({...value,married:n==='optional-joint'||n==='separate'?{...value.married??marriedTemplate2026(n),mode:n}:undefined,settlement:undefined,marriedSettlement:undefined,working:{...value.working,deductions:{...value.working.deductions,exemptions}}});
   }}/>
   <Fold title="Bases, exenciones y movimientos">
    <AssignmentReview source={source} value={value} onChange={onChange}/>
    {render(value.working.facts as unknown as Value,'facts','working.facts',n=>onChange({...value,working:{...value.working,facts:n as unknown as typeof value.working.facts}}))}
    {render(value.working.deductions as unknown as Value,'deductions','working.deductions',n=>onChange({...value,working:{...value.working,deductions:n as unknown as typeof value.working.deductions}}))}
    <ActionButton secondary title="Confirmar que no reclamo créditos por contribuciones del exterior" onPress={()=>onChange(zeroForeignCredits2026(value))}/>
   </Fold>
   {(['businessAdjustments','marriedBusinesses','pensions','personalScheduleA','educationReview','studentPrincipalReview','casualtyReview'] as const).map(k=><Fold key={k} title={title(k)}>
    {value.working[k]?render(value.working[k] as unknown as Value,k,'working.'+k,n=>onChange({...value,working:{...value.working,[k]:n}})):<ActionButton secondary title={`Completar · ${title(k)}`} onPress={()=>onChange({...value,working:{...value.working,[k]:optionalWorkingTemplate2026(k,status)}})}/>}
   </Fold>)}
   <Fold title="Ventas de valores y ganancias de capital">
    {value.married?<Body>En el cómputo opcional y las planillas separadas de cónyuges que viven juntos, estas ganancias se atribuyen50% a cada uno, según la regla de PuertoRico; el titular registral no cambia esa distribución fiscal.</Body>:null}
    <Body>Revisa valores cotizados fuera de IRA y del negocio, vendidos en efectivo en2026 con revisión del periodo de posesión. El precio de venta no es la ganancia: se concilian base ajustada y gastos una sola vez. El largo plazo compara15% con tasas normales; Puedes compensar pérdidas corrientes elegibles y revisar el exceso hasta su límite legal. Los arrastres ordinarios se revisan por origen y documento; la conjunta ordinaria requiere saldos conjuntos de los mismos cónyuges. Cómputo opcional, separadas y otras combinaciones requieren su cálculo específico. Esta revisión no mueve dinero.</Body>
    {value.capitalShort?render({ordinaryInvestmentAssetsOutsideRetirementAndBusinessReviewed:false,carryoverReview:{carryoverFilingScope:'individual',sameSpousesAndOrdinaryJointReturnsReviewed:false,completeOpeningBalancesReviewed:false,oldestFirstAllocationReviewed:false,carryoverOrigins:[]},currentYearLossNettingReviewed:false,lossEligibilityAndNoWashSalesOrCarryoversReviewed:false,...value.capitalShort} as unknown as Value,'capitalShort','capitalShort',n=>update({...root,capitalShort:n})):<ActionButton secondary title="Revisar ventas de capital" onPress={()=>onChange({...value,capitalShort:capitalShortTemplate2026()})}/>}
   </Fold>
   <Fold title="Conciliar salarios tributables y nómina">
    <Body>El salario tributable del encasillado 11 puede diferir del bruto del talonario. No se vuelve a deducir del salario una aportación al retiro que ya fue excluida. Estos datos solo concilian el cálculo contributivo; no cambian tus ingresos registrados.</Body>
    {value.salaryBasisReview?render(value.salaryBasisReview as unknown as Value,'salaryBasisReview','salaryBasisReview',n=>update({...root,salaryBasisReview:n})):<ActionButton secondary title="Revisar comprobantes salariales" onPress={()=>onChange({...value,salaryBasisReview:{year:2026,completeSalarySourcesReviewed:false,groups:[]}})}/>}
   </Fold>
   {value.married?<Fold title="Distribución entre cónyuges">{render(value.married as unknown as Value,'married','married',n=>update({...root,married:n}))}</Fold>:null}
   <Fold title="Aportaciones y certificaciones IRA">
    <Body>El balance inicial y los rendimientos no se deducen como aportaciones. La certificación anual reemplaza las aportaciones registradas de la misma cuenta; no las suma dos veces.</Body>
    <Body>Un rollover no es una aportación deducible nueva. Revisa el retiro y la reinversión completos o el traspaso directo cualificado con los comprobantes de las instituciones.</Body>
    <Body>La primera residencia permite diferir el ingreso bajo requisitos específicos. No elimina la obligación: tributará al vender o disponer de la residencia.</Body>
    {render((value.iraHomeDeferrals??[]) as unknown as Value,'iraHomeDeferrals','iraHomeDeferrals',n=>update({...root,iraHomeDeferrals:n}))}
    {render((value.ordinaryIraWithdrawals??[]) as unknown as Value,'ordinaryIraWithdrawals','ordinaryIraWithdrawals',n=>update({...root,ordinaryIraWithdrawals:n}))}
    {render((value.qualifiedIraWithdrawals??[]) as unknown as Value,'qualifiedIraWithdrawals','qualifiedIraWithdrawals',n=>update({...root,qualifiedIraWithdrawals:n}))}
    {render((value.iraRollovers??[]) as unknown as Value,'iraRollovers','iraRollovers',n=>update({...root,iraRollovers:n}))}
    {render((value.annualIraCertificates??[]) as unknown as Value,'annualIraCertificates','annualIraCertificates',n=>update({...root,annualIraCertificates:n}))}
    <ActionButton secondary title="Conciliar aportaciones con el expediente IRA" onPress={()=>{setError('');try{onChange(importIraFacts2026(value,source));}catch(e){setError(userMessage(e));}}}/>
    {value.iraCompensationReview?render(value.iraCompensationReview as unknown as Value,'iraCompensationReview','iraCompensationReview',n=>update({...root,iraCompensationReview:n})):<ActionButton secondary title="Revisar remuneración de negocio para IRA" onPress={()=>onChange({...value,iraCompensationReview:{year:2026,completeSourcesAndAdjustmentsReviewed:false,businesses:[]}})}/>}
   </Fold>
   <Fold title="Créditos y pagos revisados">
    <Body>Introduce únicamente importes cuya elegibilidad comprobaste en la regla oficial aplicable. Las retenciones deben coincidir con sus comprobantes; una deducción no es un crédito.</Body>
    {value.married?(value.marriedSettlement?render(value.marriedSettlement as unknown as Value,'marriedSettlement','marriedSettlement',n=>update({...root,marriedSettlement:n})):<ActionButton secondary title="Revisar pagos de la modalidad seleccionada" onPress={()=>onChange({...value,marriedSettlement:value.married?.mode==='separate'?{completeCreditsAndPaymentsReviewed:false,people:['a','b'].map(filerId=>({filerId,credits:[],payments:[]}))}:{completeCreditsAndPaymentsReviewed:false,joint:{credits:[],payments:[]}}})}/>):(value.settlement?render(value.settlement as unknown as Value,'settlement','settlement',n=>update({...root,settlement:n})):<ActionButton secondary title="Revisar créditos y pagos del año" onPress={()=>onChange({...value,settlement:{completeCreditsAndPaymentsReviewed:false,alreadyAppliedCoreCreditsExcludedReviewed:false,credits:[],payments:[]}})}/>)}
   </Fold>
   <Body muted>Guarda y revisa con los controles existentes de la entrevista. Los límites provienen del motor de reglas; no se introducen en estos campos.</Body>
   <ErrorNotice message={error}/>
  </>:null}
 </Card>;
}
function FragmentField({children}:{children:React.ReactNode}){return <>{children}</>;}
function AssignmentReview({source,value,onChange}:{source:TaxSnapshot;value:ReviewedCase2026;onChange:(v:ReviewedCase2026)=>void}){
 const movements=source.movements.filter(m=>!m.deletedAt&&['income','expense'].includes(m.kind)&&!(m.kind==='expense'&&m.useKind==='personal'&&!m.taxReview&&!source.entries.some(e=>e.movementId===m.id&&e.year===2026&&e.sourceVersion===m.version&&e.useKind!=='personal')));
 return <Fold title="Clasificación de los movimientos">
  <Body>Clasifica cada ingreso y desembolso aplicable. Los importes provienen de tus registros; revisarlos aquí no los suma otra vez.</Body>
  {movements.map(m=>{
   const a=value.working.assignments.find(a=>a.movementId===m.id);
   const put=(patch:Partial<NonNullable<typeof a>>)=>onChange({...value,working:{...value.working,facts:{...value.working.facts,scopeReviewed:false},assignments:[...value.working.assignments.filter(a=>a.movementId!==m.id),{movementId:m.id,movementVersion:m.version,activity:a?.activity??'M',expenseTreatment:a?.expenseTreatment??'operating',...patch}]}});
   return <Fold key={m.id} title={`${m.description} · ${m.date} · USD ${decimal(m.amountCents)}`}>
    {a&&a.movementVersion!==m.version?<Body>El movimiento cambió. Revisa su clasificación para confirmar esta versión.</Body>:null}
    <Choices label="Actividad a la que pertenece" value={a?.movementVersion===m.version?a.activity:''} options={options(['','Pendiente'],...enumOptions('activity','',{})!)} onChange={activity=>{if(activity)put({activity:activity as NonNullable<typeof a>['activity']});}}/>
    {m.kind==='expense'&&a?<Choices label="Tratamiento del desembolso" value={a.expenseTreatment??'operating'} options={enumOptions('expenseTreatment','',{})!} onChange={expenseTreatment=>put({expenseTreatment:expenseTreatment as NonNullable<typeof a>['expenseTreatment']})}/>:null}
   </Fold>;
  })}
 </Fold>;
}
