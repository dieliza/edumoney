import {verifyPrincipalResidenceExclusion2026,type PrincipalResidenceReview2026} from './pr-2026-capital-principal-residence';
import {verifyInvestmentLandBasis2026,type InvestmentLandBasis2026,type CapitalAssetKind2026} from './pr-2026-capital-investment-land';
import {prepareCapitalCarryovers2026,type CapitalCarryoverReview2026} from './pr-2026-capital-carryovers';
import {netCurrentCapital2026} from './pr-2026-capital-current-net';
import {cents} from '../../core/money';
import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {ActivityAssignment} from './pr-2026-annex-workpaper';
import type {Married2026Facts} from './pr-2026-married';
import {PR_2026_CANDIDATE} from './pr-2026-candidate';
import {money,safe} from './pr-2026-exact';
export const PR_2026_CAPITAL_SHORT={id:'PR-2026-capital-short.10',year:2026,code:PR_2026_CANDIDATE.code,sections:'1023.02;1033.20;1034.01(a),(b);1034.02;1034.03',scope:'listed-securities-investment-land-and-full-home-exclusion'} as const;
export type CapitalShortTrade2026={capitalAssetKind?:CapitalAssetKind2026;investmentLandReview?:InvestmentLandBasis2026;principalResidenceReview?:PrincipalResidenceReview2026;id:string;ownerId:string;assetRef:string;taxTreatment?:'short-term'|'long-term-15-or-normal';acquiredOn:string;soldOn:string;documentId:string;documentVersion:number;certificateLineId:string;grossProceeds:ConfirmedMoney;adjustedBasis:ConfirmedMoney;sellingExpenses:ConfirmedMoney;certifiedWithheld:ConfirmedMoney;
 ownershipAndMaritalPropertyReviewed:boolean;brokerDatesAdjustedBasisGrossAndFeesReviewed:boolean;noGiftInheritanceReorgOptionShortSaleRelatedPartyOrDecreeReviewed:boolean;
 existingIncomeBasis:'sale-proceeds'|'gain-only'|'pending';existingIncomeMovementId:string|null;existingIncomeMovementVersion:number;noSeparateGainIncomeRecordedReviewed:boolean};
export type CapitalShortReview2026={ordinaryInvestmentAssetsOutsideRetirementAndBusinessReviewed?:boolean;year:2026;carryoverReview?:CapitalCarryoverReview2026;currentYearLossNettingReviewed?:boolean;lossEligibilityAndNoWashSalesOrCarryoversReviewed?:boolean;completeAllDispositionsNoLossesCarryoversOrOtherCapitalCasesReviewed:boolean;listedInvestmentsOutsideRetirementAndBusinessReviewed:boolean;fullYearPrIndividualCashSalesUsdReviewed:boolean;trades:CapitalShortTrade2026[]};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** A tax-only bridge: sale proceeds are not profit, and a tax view never posts
 * another cash receipt. Losses and special bases remain explicit until
 * their own complete computation is available. No federal holding-period rule.
 */
function reconcileCapitalTrades2026(source:TaxSnapshot,facts:CapitalShortReview2026|undefined,owners:readonly string[]=['a'],allowShared=false,splitSpouses=false){
 const pending:string[]=[],assignments:ActivityAssignment[]=[],incomeOwners:Married2026Facts['incomes']=[],additions:TaxSnapshot['movements']=[],entries:TaxSnapshot['entries']=[],views:NonNullable<TaxSnapshot['reviewedCapitalIncomeViews']>=[];
 const ids=new Set<string>(),lines=new Set<string>(),incomes=new Set<string>(),values=new Map<string,number>(),byDocument=new Map<string,{gross:bigint;net:bigint;gain:bigint;existing:Map<string,number>;virtual:Map<string,number>}>();const residenceOwners=new Set<string>(),residenceSales=new Set<string>();let residenceExcluded=0n;let total=0n,longTotal=0n,proceeds=0n,bases=0n,costs=0n;
 if(facts?.currentYearLossNettingReviewed&&!facts.lossEligibilityAndNoWashSalesOrCarryoversReviewed)pending.push('capital-net-loss-eligibility');
 if(facts&&(source.year!==2026||facts.year!==2026||!facts.completeAllDispositionsNoLossesCarryoversOrOtherCapitalCasesReviewed||!(facts.trades?.some(r=>r.capitalAssetKind==='pr-investment-land'||r.capitalAssetKind==='pr-principal-residence')?facts.ordinaryInvestmentAssetsOutsideRetirementAndBusinessReviewed:facts.listedInvestmentsOutsideRetirementAndBusinessReviewed)||!facts.fullYearPrIndividualCashSalesUsdReviewed||!Array.isArray(facts.trades)))pending.push('capital-short-scope');
 for(const r of facts?.trades??[]){
  const land=r.capitalAssetKind==='pr-investment-land',home=r.capitalAssetKind==='pr-principal-residence';let excluded=0n;
  if(r.capitalAssetKind!==undefined&&!['listed-security','pr-investment-land','pr-principal-residence'].includes(r.capitalAssetKind)||!!r.investmentLandReview!==land||!!r.principalResidenceReview!==home){pending.push('capital-land-kind-and-evidence');continue;}
  if(home){const propertySale=JSON.stringify([r.assetRef.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' '),r.soldOn]);if(residenceSales.has(propertySale)){pending.push('capital-home-exclusion-duplicate-property-sale');continue;}residenceSales.add(propertySale);const reviewed=verifyPrincipalResidenceExclusion2026(source,r.principalResidenceReview!,{ownerId:r.ownerId,acquiredOn:r.acquiredOn,soldOn:r.soldOn,grossProceedsCents:r.grossProceeds.cents,sellingExpensesCents:r.sellingExpenses.cents,adjustedBasisCents:r.adjustedBasis.cents,singleIndividual:owners.length===1&&!allowShared&&!splitSpouses,ordinaryJoint:allowShared&&!splitSpouses&&owners.length===2&&owners.includes('a')&&owners.includes('b')});if(reviewed.pending.length||reviewed.excludedTaxpayerIds.some(id=>residenceOwners.has(id))){pending.push(...reviewed.pending,...reviewed.excludedTaxpayerIds.some(id=>residenceOwners.has(id))?['capital-home-exclusion-duplicate-election']:[]);continue;}reviewed.excludedTaxpayerIds.forEach(id=>residenceOwners.add(id));excluded=BigInt(reviewed.excludedGainCents!);}
  if(land){const reviewed=verifyInvestmentLandBasis2026(source,r.investmentLandReview!,r.adjustedBasis.cents);if(reviewed.pending.length){pending.push(...reviewed.pending);continue;}}
  if(!r.id.trim()||ids.has(r.id)||!r.assetRef.trim()||!r.certificateLineId.trim()||!r.ownershipAndMaritalPropertyReviewed||!land&&!home&&!r.brokerDatesAdjustedBasisGrossAndFeesReviewed||!r.noGiftInheritanceReorgOptionShortSaleRelatedPartyOrDecreeReviewed||(r.ownerId==='shared'?!allowShared:!owners.includes(r.ownerId))){pending.push('capital-short-identity-and-owner');continue;}
  ids.add(r.id);
  if(!date(r.acquiredOn)||!date(r.soldOn)||!r.soldOn.startsWith('2026-')||r.acquiredOn>r.soldOn){pending.push('capital-short-dates');continue;}
  const isLong=r.taxTreatment==='long-term-15-or-normal';if(r.taxTreatment!==undefined&&!['short-term','long-term-15-or-normal'].includes(r.taxTreatment)){pending.push('capital-short-treatment');continue;}if(isLong?r.acquiredOn>='2025'+r.soldOn.slice(4):r.acquiredOn<'2025'+r.soldOn.slice(4)){pending.push('capital-short-long-term');continue;}
  if(!r.grossProceeds.verified||!r.adjustedBasis.verified||!r.sellingExpenses.verified||!r.certifiedWithheld.verified){pending.push('capital-short-amounts');continue;}
  const gross=money(r.grossProceeds.cents),basis=money(r.adjustedBasis.cents),fees=money(r.sellingExpenses.cents);
  if(gross===0n||fees>gross||money(r.certifiedWithheld.cents)!==0n){pending.push('capital-short-cash-and-withholding');continue;}
  const net=gross-fees,rawRealized=net-basis,financialGain=rawRealized>0n?rawRealized:0n,realized=rawRealized-excluded;if(realized<0n&&!facts?.currentYearLossNettingReviewed){pending.push('capital-short-loss');continue;}const gain=realized>0n?realized:0n;
  const docs=source.documents.filter(d=>d.id===r.documentId&&!d.deletedAt),d=docs[0];
  if(docs.length!==1||d.version!==r.documentVersion||!['received','corrected'].includes(d.status)||source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt)){pending.push('capital-short-current-document');continue;}
  const line=JSON.stringify([/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():d.id,r.certificateLineId.trim()]);
  if(lines.has(line)){pending.push('capital-short-duplicate-line');continue;}
  let movementId:string,version:number;
  if(r.existingIncomeMovementId){const matches=source.movements.filter(m=>m.id===r.existingIncomeMovementId&&!m.deletedAt),m=matches[0],reviews=source.entries.filter(e=>e.movementId===m?.id&&e.year===2026&&e.sourceVersion===m?.version&&['received','corrected'].includes(e.status));
   if(matches.length!==1||m.version!==r.existingIncomeMovementVersion||m.kind!=='income'||m.useKind!=='personal'||m.date!==r.soldOn||!['sale-proceeds','gain-only'].includes(r.existingIncomeBasis)||realized<0n&&r.existingIncomeBasis==='gain-only'||m.grossCents!==(r.existingIncomeBasis==='sale-proceeds'?r.grossProceeds.cents:safe(financialGain))||m.amountCents!==(r.existingIncomeBasis==='sale-proceeds'?safe(net):safe(financialGain))||m.withholdingCents!==0||d.movementId!==null&&d.movementId!==m.id||reviews.length!==1||reviews[0].classification!=='other_income'||reviews[0].useKind!=='personal'||incomes.has(m.id)){pending.push('capital-short-existing-income');continue;}
   movementId=m.id;version=m.version;
  }else{movementId='tax-only:pr-capital-short:'+r.id;version=d.version;if(!r.noSeparateGainIncomeRecordedReviewed||d.movementId!==null||source.movements.some(m=>m.id===movementId)||source.entries.some(e=>e.id===movementId)){pending.push('capital-short-separate-income');continue;}
   additions.push({id:movementId,kind:'income',amountCents:cents(0),grossCents:cents(safe(gain)),withholdingCents:cents(0),date:r.soldOn,version,deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,idempotencyKey:movementId,currency:'USD',description:'Ganancia de capital · vista contributiva',categoryId:null,paymentMethod:'bank',taxReview:true,useKind:'personal',createdAt:r.soldOn,updatedAt:r.soldOn});
   entries.push({id:movementId,year:2026,movementId,documentId:d.id,classification:'other_income',useKind:'personal',businessBps:null,status:'received',notes:'Ganancia contributiva; no registra dinero nuevo.',sourceVersion:version,version:1});
  }
  const group=byDocument.get(d.id)??{gross:0n,net:0n,gain:0n,existing:new Map<string,number>(),virtual:new Map<string,number>()};group.gross+=gross;group.net+=net;group.gain+=gain;(r.existingIncomeMovementId?group.existing:group.virtual).set(movementId,version);byDocument.set(d.id,group);
  views.push({movementId,movementVersion:version,documentId:d.id,documentVersion:d.version,gainCents:safe(gain),longTermGainCents:isLong?safe(gain):0,realizedGainCents:safe(realized),realizedLongTerm:isLong});values.set(movementId,safe(gain));assignments.push({movementId,movementVersion:version,activity:'ordinary-capital'});
  incomeOwners.push({movementId,movementVersion:version,documentId:d.id,documentVersion:d.version,certificateLineId:r.certificateLineId,kind:'ordinary-capital',ownerId:splitSpouses||r.ownerId==='shared'?null:r.ownerId,taxableAgi:{cents:safe(gain),verified:true},taxYearNatureAndNoPreferentialRateReviewed:!isLong,capitalPreferentialComparisonReviewed:isLong});lines.add(line);incomes.add(movementId);total+=gain;if(isLong)longTotal+=gain;proceeds+=gross;bases+=basis;costs+=fees;residenceExcluded+=excluded;
 }
 const statementValues=new Map<string,number>(),links:TaxSnapshot['links']=[];
 for(const [documentId,g]of byDocument){const statements=source.statements.filter(s=>s.year===2026&&s.documentId===documentId&&['received','corrected'].includes(s.status)&&!source.statements.some(n=>n.year===2026&&n.supersedesId===s.id&&['received','corrected'].includes(n.status)));
  if(!statements.length)continue;
  const s=statements[0],current=source.links.filter(l=>l.statementId===s.id);
  if(statements.length!==1||s.grossCents===null||BigInt(s.grossCents)!==g.gross||s.withheldCents!==0||s.documentVersion!==source.documents.find(d=>d.id===documentId)?.version||s.netCents!==null&&BigInt(s.netCents)!==g.net||current.length!==g.existing.size||new Set(current.map(l=>l.movementId)).size!==current.length||current.some(l=>g.existing.get(l.movementId)!==l.movementVersion)){pending.push('capital-short-statement-reconciliation');continue;}
  statementValues.set(s.id,safe(g.gain));for(const [movementId,movementVersion]of g.virtual)links.push({statementId:s.id,movementId,movementVersion});
 }
 const ok=!pending.length;
 return {principalResidenceExcludedGainCents:ok?safe(residenceExcluded):null,ruleVersion:PR_2026_CAPITAL_SHORT.id,pending:[...new Set(pending)],gainCents:ok?safe(total):null,longTermGainCents:ok?safe(longTotal):null,grossProceedsCents:ok?safe(proceeds):null,adjustedBasisCents:ok?safe(bases):null,sellingExpensesCents:ok?safe(costs):null,assignments:ok?assignments:[],incomeOwners:ok?incomeOwners:[],
 source:ok&&facts?{...source,reviewedCapitalIncomeViews:[...(source.reviewedCapitalIncomeViews??[]),...views],movements:[...source.movements.map(m=>values.has(m.id)?{...m,grossCents:cents(values.get(m.id)!)}:m),...additions],entries:[...source.entries,...entries],links:[...source.links,...links],statements:source.statements.map(s=>statementValues.has(s.id)?{...s,grossCents:statementValues.get(s.id)!}:s)}:source};
}

export function reconcileCapitalShort2026(source:TaxSnapshot,facts:CapitalShortReview2026|undefined,owners:readonly string[]=['a'],allowShared=false,splitSpouses=false){
 const detail=reconcileCapitalTrades2026(source,facts,owners,allowShared,splitSpouses);
 if(facts?.carryoverReview?.carryoverOrigins.length&&!facts.currentYearLossNettingReviewed)return {...detail,pending:[...detail.pending,'capital-carry-current-year-review'],source,gainCents:null,longTermGainCents:null,netting:null,carryover:null};
 if(!facts?.currentYearLossNettingReviewed||detail.pending.length)return {...detail,netting:null,carryover:null};
 if(!facts.trades.length&&facts.carryoverReview?.carryoverOrigins.length){const carryover=prepareCapitalCarryovers2026(source,facts.carryoverReview,{aggregateId:null,netGainCents:0,longTermGainCents:0},owners,[],{ordinaryJoint:allowShared&&!splitSpouses&&owners.length===2,separateColumns:splitSpouses});return {...detail,pending:carryover.pending,source:carryover.source,netting:null,carryover};}
 const net=netCurrentCapital2026(detail.source,detail.assignments.map(a=>a.movementId));
 if(net.pending.length||!net.aggregateId)return {...detail,pending:net.pending,source,gainCents:null,longTermGainCents:null,assignments:[],incomeOwners:[],netting:net,carryover:null};
 const carryover=prepareCapitalCarryovers2026(net.source,facts.carryoverReview,{aggregateId:net.aggregateId,netGainCents:net.netGainCents!,longTermGainCents:net.longTermGainCents!},owners,detail.incomeOwners,{ordinaryJoint:allowShared&&!splitSpouses&&owners.length===2,separateColumns:splitSpouses});
 if(carryover.pending.length)return {...detail,pending:carryover.pending,source,gainCents:null,longTermGainCents:null,assignments:[],incomeOwners:[],netting:net,carryover};
 const first=detail.incomeOwners[0],id=net.aggregateId;
 return {...detail,source:carryover.source,gainCents:carryover.netGainCents,longTermGainCents:carryover.longTermGainCents,netting:net,carryover,assignments:[...detail.assignments,{movementId:id,movementVersion:1,activity:'ordinary-capital' as const}],incomeOwners:[...detail.incomeOwners.map(r=>({...r,taxableAgi:{cents:0,verified:true},taxYearNatureAndNoPreferentialRateReviewed:true,capitalPreferentialComparisonReviewed:false})),{...first,movementId:id,movementVersion:1,certificateLineId:'annual-capital-net:2026',ownerId:splitSpouses?null:owners[0],taxableAgi:{cents:carryover.netGainCents!,verified:true},taxYearNatureAndNoPreferentialRateReviewed:carryover.longTermGainCents===0,capitalPreferentialComparisonReviewed:carryover.longTermGainCents!==0}]};
}
