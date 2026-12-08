import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import type {IraHomeDeferral2026,IraHomeObligation} from './pr-2026-ira-home-deferrals';
import type {ActivityAssignment} from './pr-2026-annex-workpaper';
import type {Married2026Facts} from './pr-2026-married';
import {verifyIraHomeCapitalLink2026,type IraHomeCapitalContext2026} from './pr-2026-ira-home-capital';
import {cents} from '../../core/money';
import {money,safe} from './pr-2026-exact';
export type IraPriorHomeReview2026={originYear:number;distributionDate:string;priorReturnDocumentId:string;priorReturnDocumentVersion:number;returnDeferredAmount:ConfirmedMoney;recognizedBefore2026:ConfirmedMoney;sameTaxpayerAndOriginalPrDeductibleAccountReviewed:boolean;originalFiledReturnNotDraftAndDeferralReviewed:boolean;originalInstitutionGrossBasisTaxableAndFullUseReviewed:boolean;noOriginalBankExclusionOrPreferentialElectionReviewed:boolean;noConversionInheritanceOrOwnerChangeReviewed:boolean;noPartialDispositionOrOtherPriorRecognitionReviewed:boolean;priorYearOnlyNoNewTransferReviewed:boolean;propertyIdentityAnd2026DispositionReviewed:boolean};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const object=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const known=(v:unknown):v is ConfirmedMoney=>object(v)&&v.verified===true&&typeof v.cents==='number'&&Number.isSafeInteger(v.cents)&&v.cents>=0;
const identity=(s:string)=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
export function iraPriorHomeTemplate2026():IraPriorHomeReview2026{return {originYear:2025,distributionDate:'',priorReturnDocumentId:'',priorReturnDocumentVersion:0,returnDeferredAmount:{cents:0,verified:false},recognizedBefore2026:{cents:0,verified:false},sameTaxpayerAndOriginalPrDeductibleAccountReviewed:false,originalFiledReturnNotDraftAndDeferralReviewed:false,originalInstitutionGrossBasisTaxableAndFullUseReviewed:false,noOriginalBankExclusionOrPreferentialElectionReviewed:false,noConversionInheritanceOrOwnerChangeReviewed:false,noPartialDispositionOrOtherPriorRecognitionReviewed:false,priorYearOnlyNoNewTransferReviewed:false,propertyIdentityAnd2026DispositionReviewed:false};}
export function resetIraPriorHomeReview2026(p:IraPriorHomeReview2026):IraPriorHomeReview2026{return {...iraPriorHomeTemplate2026(),originYear:p.originYear,distributionDate:p.distributionDate,priorReturnDocumentId:p.priorReturnDocumentId,priorReturnDocumentVersion:p.priorReturnDocumentVersion,returnDeferredAmount:{...p.returnDeferredAmount,verified:false},recognizedBefore2026:{...p.recognizedBefore2026,verified:false}};}
/** Changing origin requires a fresh documentary review and never selects a financial withdrawal. */
export function changeIraHomeOrigin2026(r:IraHomeDeferral2026,origin:NonNullable<IraHomeDeferral2026['deferralOrigin']>):IraHomeDeferral2026{
 const next={...r,deferralOrigin:origin,withdrawalId:'',withdrawalVersion:0,purpose:'purchase' as const,distributionBasisAllocationReviewed:false,noDispositionThroughTaxYearEndReviewed:false};
 delete next.dispositionReview;delete next.priorYearReview;
 for(const key of Object.keys(next) as (keyof IraHomeDeferral2026)[]){const v=next[key];if(typeof v==='boolean')(next as unknown as Record<string,unknown>)[key]=false;else if(known(v))(next as unknown as Record<string,unknown>)[key]={...v,verified:false};}
 if(origin==='certified-prior-year')next.priorYearReview=iraPriorHomeTemplate2026();
 return next;
}
/** Audit reconstruction preserves a potential obligation, never discharges it.
 * This reference identifies documentary evidence, not a current financial withdrawal. */
export function priorHomeObligationRecord2026(raw:unknown):{pending:string[];obligation:IraHomeObligation|null}{
 if(!object(raw)||!object(raw.priorYearReview))return {pending:['IRA-home-prior-history-proof'],obligation:null};
 const r=raw,p=r.priorYearReview as Record<string,unknown>;
 if(p.originYear!==2025||!known(r.certifiedGross)||!known(r.certifiedExemptBasis)||r.certifiedGross.cents<=r.certifiedExemptBasis.cents||!known(r.certifiedTaxable)||r.certifiedTaxable.cents!==r.certifiedGross.cents-r.certifiedExemptBasis.cents)return {pending:['IRA-home-prior-history-basis'],obligation:null};
 const purpose=r.purpose??'purchase';if(purpose!=='purchase'&&purpose!=='construction')return {pending:['IRA-home-prior-history-purpose'],obligation:null};
 const refs=[{id:r.documentId,version:r.documentVersion},...purpose==='construction'?[{id:r.constructionContractDocumentId,version:r.constructionContractDocumentVersion},{id:r.constructionPaymentDocumentId,version:r.constructionPaymentDocumentVersion}]:[{id:r.deedDocumentId,version:r.deedDocumentVersion}],{id:p.priorReturnDocumentId,version:p.priorReturnDocumentVersion}];
 if(typeof r.id!=='string'||!r.id.trim()||typeof r.taxpayerId!=='string'||!r.taxpayerId.trim()||typeof r.propertyRef!=='string'||!r.propertyRef.trim()||typeof r.certificateLineId!=='string'||!r.certificateLineId.trim()||refs.some(d=>typeof d.id!=='string'||!d.id||typeof d.version!=='number'||!Number.isSafeInteger(d.version)||d.version<1))return {pending:['IRA-home-prior-history-evidence'],obligation:null};
 const documentRefs=refs as {id:string;version:number}[];
 return {pending:[],obligation:{originKind:'certified-prior-year',originYear:2025,id:r.id,taxpayerId:r.taxpayerId,propertyRef:r.propertyRef.trim(),withdrawalId:'prior-document:'+r.id,withdrawalVersion:1,certificateLineId:r.certificateLineId,amountCents:r.certifiedTaxable.cents,grossCents:r.certifiedGross.cents,exemptBasisCents:r.certifiedExemptBasis.cents,purpose,documentRefs,documentIds:[...new Set(documentRefs.map(d=>d.id))],status:'review-required',reason:'prior-year-review'}};
}
/** A filed 2025 deferral, not another 2026 transfer, contribution or exemption.
 * The 2026 recognition is ordinary income regardless of property capital gain. */
export function reconcilePriorIraHome2026(source:TaxSnapshot,rows:IraHomeDeferral2026[],owners:readonly string[],capitalContext?:IraHomeCapitalContext2026){
 const pending:string[]=[],ids=new Set<string>(),lines=new Set<string>(),properties=new Map<string,string>(),deeds=new Map<string,{gross:bigint;total:bigint;property:string}>();
 const additions:TaxSnapshot['movements']=[],entries:TaxSnapshot['entries']=[],assignments:ActivityAssignment[]=[],incomeOwners:Married2026Facts['incomes']=[],obligations:IraHomeObligation[]=[];let recognized=0n,outstanding=0n;
 const current=(id:string,version:number)=>{const ds=source.documents.filter(d=>d.id===id&&!d.deletedAt);return ds.length===1&&ds[0].version===version&&['received','corrected'].includes(ds[0].status)&&!source.documents.some(d=>d.supersedesId===id&&!d.deletedAt)?ds[0]:null;};
 if(source.year!==2026)pending.push('IRA-home-prior-year');
 for(const r of rows){const p=r.priorYearReview,record=priorHomeObligationRecord2026(r);if(record.pending.length||!record.obligation||!p){pending.push(...record.pending);continue;}const obligation=record.obligation;
  if(r.deferralOrigin!=='certified-prior-year'||!['purchase','construction'].includes(r.purpose??'purchase')||ids.has(r.id)||!owners.includes(r.taxpayerId)||r.withdrawalId||r.withdrawalVersion!==0||!known(p.returnDeferredAmount)||p.returnDeferredAmount.cents!==obligation.amountCents||!known(p.recognizedBefore2026)||p.recognizedBefore2026.cents!==0||p.sameTaxpayerAndOriginalPrDeductibleAccountReviewed!==true||p.originalFiledReturnNotDraftAndDeferralReviewed!==true||p.originalInstitutionGrossBasisTaxableAndFullUseReviewed!==true||p.noOriginalBankExclusionOrPreferentialElectionReviewed!==true||p.noConversionInheritanceOrOwnerChangeReviewed!==true||p.noPartialDispositionOrOtherPriorRecognitionReviewed!==true||p.priorYearOnlyNoNewTransferReviewed!==true||p.propertyIdentityAnd2026DispositionReviewed!==true){pending.push('IRA-home-prior-scope');continue;}
  ids.add(r.id);
  if(!date(p.distributionDate)||!p.distributionDate.startsWith('2025-')||!date(r.paidDate)||r.paidDate<p.distributionDate||(Date.parse(r.paidDate+'T00:00:00Z')-Date.parse(p.distributionDate+'T00:00:00Z'))/86400000>15||r.distributionBasisAllocationReviewed!==true||!known(r.certifiedWithheld)||r.certifiedWithheld.cents!==0||!known(r.certifiedHomeUse)||r.certifiedHomeUse.cents!==r.certifiedGross.cents||!known(r.certifiedDeedIraTotal)||r.certifiedDeedIraTotal.cents<=0){pending.push('IRA-home-prior-dates-and-amounts');continue;}
  const docs=obligation.documentRefs.map(d=>current(d.id,d.version));if(docs.some(d=>!d)){pending.push('IRA-home-prior-current-evidence');continue;}const institution=docs[0]!,application=docs[r.purpose==='construction'?2:1]!;
  if(r.purpose==='construction'&&(r.constructionContractCostsStagesSubmittedReviewed!==true||r.principalResidenceConstructionReviewed!==true)){pending.push('IRA-home-prior-construction-proof');continue;}
  if(institution.movementId&&source.movements.some(m=>m.id===institution.movementId&&!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-'))){pending.push('IRA-home-prior-current-cash-conflict');continue;}
  const key=JSON.stringify([/^[a-f0-9]{64}$/i.test(institution.sha256)?institution.sha256.toLowerCase():institution.id,r.certificateLineId.trim()]);if(lines.has(key)||properties.has(r.taxpayerId)&&properties.get(r.taxpayerId)!==identity(r.propertyRef)){pending.push('IRA-home-prior-duplicate-or-property');continue;}lines.add(key);properties.set(r.taxpayerId,identity(r.propertyRef));
  const deedKey=/^[a-f0-9]{64}$/i.test(application.sha256)?application.sha256.toLowerCase():application.id,previous=deeds.get(deedKey),total=money(r.certifiedDeedIraTotal.cents);if(previous&&(previous.total!==total||previous.property!==identity(r.propertyRef))){pending.push('IRA-home-prior-deed-total');continue;}deeds.set(deedKey,{gross:(previous?.gross??0n)+money(r.certifiedGross.cents),total,property:identity(r.propertyRef)});
  if(r.noDispositionThroughTaxYearEndReviewed===true){if(r.dispositionReview){pending.push('IRA-home-prior-conflicting-disposition');continue;}outstanding+=BigInt(obligation.amountCents);obligations.push(obligation);continue;}
  const sale=r.dispositionReview;if(r.noDispositionThroughTaxYearEndReviewed!==false||!sale||!date(sale.date)||!sale.date.startsWith('2026-')||sale.date<r.paidDate||sale.ordinaryIncomeRegardlessOfPropertyGainReviewed!==true||sale.propertyGainOrLossAndExemptionReviewed!==true||sale.noSeparateDeferredIncomeRecordedReviewed!==true||!known(sale.certifiedTaxablePropertyGain)){pending.push('IRA-home-prior-disposition');continue;}
  const link=verifyIraHomeCapitalLink2026(sale,r.propertyRef,r.taxpayerId,capitalContext,r);if(link.pending.length){pending.push(...link.pending);continue;}
  const deed=current(sale.documentId,sale.documentVersion),tax=current(sale.propertyTaxDocumentId,sale.propertyTaxDocumentVersion);if(!deed||!tax||deed.id===tax.id||/^[a-f0-9]{64}$/i.test(deed.sha256)&&deed.sha256.toLowerCase()===tax.sha256.toLowerCase()||obligation.documentIds.includes(deed.id)||obligation.documentIds.includes(tax.id)||deed.movementId!==null&&deed.movementId!==link.financialMovementId||tax.movementId!==null){pending.push('IRA-home-prior-disposition-evidence');continue;}
  const movementId='tax-only:pr-ira-prior-home:'+r.id;if(source.movements.some(m=>m.id===movementId)||source.entries.some(e=>e.id===movementId)){pending.push('IRA-home-prior-duplicate-income');continue;}
  additions.push({id:movementId,kind:'income',amountCents:cents(0),grossCents:cents(obligation.amountCents),withholdingCents:cents(0),date:sale.date,version:r.documentVersion,deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,idempotencyKey:movementId,currency:'USD',description:'Reconocimiento2026 de IRA diferida en2025 · vista contributiva',categoryId:null,paymentMethod:'bank',taxReview:true,useKind:'personal',createdAt:sale.date,updatedAt:sale.date});
  entries.push({id:movementId,year:2026,movementId,documentId:deed.id,classification:'other_income',useKind:'personal',businessBps:null,status:'received',notes:'No registra efectivo ni otra aportación IRA.',sourceVersion:r.documentVersion,version:1});assignments.push({movementId,movementVersion:r.documentVersion,activity:'ordinary-retirement'});incomeOwners.push({movementId,movementVersion:r.documentVersion,documentId:deed.id,documentVersion:deed.version,certificateLineId:r.certificateLineId,kind:'ordinary-retirement',ownerId:r.taxpayerId,taxableAgi:{cents:obligation.amountCents,verified:true},taxYearNatureAndNoPreferentialRateReviewed:true});recognized+=BigInt(obligation.amountCents);
  obligations.push({...obligation,reviewedRecognition:{year:2026,date:sale.date,amountCents:obligation.amountCents,documentRefs:[{id:deed.id,version:deed.version},{id:tax.id,version:tax.version}]}});
 }
 for(const d of deeds.values())if(d.gross!==d.total)pending.push('IRA-home-prior-deed-total');const ok=pending.length===0;
 return {pending:[...new Set(pending)],recognizedIncomeCents:ok?safe(recognized):null,outstandingDeferredCents:ok?safe(outstanding):null,reviewedCount:ok?rows.length:0,assignments:ok?assignments:[],incomeOwners:ok?incomeOwners:[],obligations:ok?obligations:[],source:ok&&rows.length?{...source,movements:[...source.movements,...additions],entries:[...source.entries,...entries]}:source};
}

/** A purpose change invalidates prior claims and document amounts while preserving the record. */
export function changePriorIraHomePurpose2026(r:IraHomeDeferral2026,purpose:'purchase'|'construction'):IraHomeDeferral2026{
 const next={...r,purpose,distributionBasisAllocationReviewed:false,constructionContractCostsStagesSubmittedReviewed:false,principalResidenceConstructionReviewed:false};
 if(r.priorYearReview)next.priorYearReview=resetIraPriorHomeReview2026(r.priorYearReview);
 for(const key of ['certifiedGross','certifiedExemptBasis','certifiedTaxable','certifiedWithheld','certifiedHomeUse','certifiedDeedIraTotal'] as const)next[key]={cents:r[key]?.cents??0,verified:false};
 return next;
}
