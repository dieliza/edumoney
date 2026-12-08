import {UserInputError} from '../../core/errors';
import type {TaxSnapshot} from '../tax/types';
import {deductionApprovalStamp} from './annual-snapshot';
import type {RespuestaContributiva} from './annual-guided';
import {simulatePrCoreCandidate, type CoreCandidateInput,type ConfirmedMoney} from './pr-core-candidate';

/** Working classifications, not official 2026 line numbers or approved tax treatments. */
export type AnnexActivity = 'salary'|'pension'|'ordinary-retirement'|'ordinary-capital'|'J'|'K'|'L'|'M'|'N';
export type ActivityAssignment = {movementId:string;movementVersion:number;activity:AnnexActivity;expenseTreatment?:'operating'|'inventory'|'capital'};
export type AnnexBucket = {activity:AnnexActivity;grossCents:number;reviewedExpenseCents:number;withheldCents:number;operatingNetCents:number;movementIds:string[]};
const validMoney=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const add=(a:number,b:number)=>{const n=a+b;if(!Number.isSafeInteger(n))throw new UserInputError('Importe anual fuera del rango seguro.');return n;};
const validDate=(s:string)=>/^2026-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;

/** Read-only bridge from the existing ledger and versioned reviews into annex working papers.
 * Statements are reconciliation evidence, never additional income. Unknown is never zero.
 * Operating profit is not automatically taxable profit (inventory, depreciation and losses differ).
 */
export function preparePr2026AnnexWorkpaper(source:TaxSnapshot, assignments:ActivityAssignment[], answers:RespuestaContributiva[]=[]) {
  if(source.year!==2026)throw new UserInputError('El expediente debe corresponder a 2026.');
  const pending:string[]=[],buckets=new Map<AnnexActivity,AnnexBucket>(),seen=new Set<string>();
  const deferredCosts:{movementId:string;movementVersion:number;activity:AnnexActivity;treatment:'inventory'|'capital';cents:number}[]=[];
  const decisions=new Map(answers.map(a=>[a.clave,a.valor]));
  const eligible=new Map<string,{version:number;gross:number;withheld:number}>();
  for(const m of source.movements){
    if(m.deletedAt||!['income','expense'].includes(m.kind)||!m.date.startsWith('2026-'))continue;
    // Explicit personal spending stays outside the business interview. A current
    // business/mixed/unknown review overrides that original capture context.
    if(m.kind==='expense'&&m.useKind==='personal'&&!m.taxReview&&!source.entries.some(e=>e.movementId===m.id&&e.year===2026&&e.sourceVersion===m.version&&e.useKind!=='personal'))continue;
    if(seen.has(m.id)){pending.push(`duplicate-movement:${m.id}`);continue;}seen.add(m.id);
    if(!validDate(m.date)){pending.push(`invalid-date:${m.id}`);continue;}
    const choices=assignments.filter(a=>a.movementId===m.id);
    if(choices.length!==1||choices[0].movementVersion!==m.version){pending.push(`activity-review:${m.id}`);continue;}
    const activity=choices[0].activity;
    if(!['salary','pension','ordinary-retirement','ordinary-capital','J','K','L','M','N'].includes(activity))throw new UserInputError('Actividad no reconocida.');
    const reviews=source.entries.filter(e=>e.movementId===m.id&&e.year===2026&&e.sourceVersion===m.version&&['received','corrected'].includes(e.status));
    if(reviews.length!==1){pending.push(`current-review:${m.id}`);continue;}
    const review=reviews[0];
    const bucket=buckets.get(activity)??{activity,grossCents:0,reviewedExpenseCents:0,withheldCents:0,operatingNetCents:0,movementIds:[]};
    if(m.kind==='income'){
      if(review.classification!==(activity==='salary'?'salary':'other_income')){pending.push(`income-classification:${m.id}`);continue;}
      if(activity==='ordinary-capital'){const v=source.reviewedCapitalIncomeViews?.filter(v=>v.movementId===m.id&&v.movementVersion===m.version)??[];if(v.length!==1||v[0].gainCents!==m.grossCents||(v[0].longTermGainCents!==undefined&&(!validMoney(v[0].longTermGainCents)||v[0].longTermGainCents>v[0].gainCents))||m.withholdingCents!==0||!source.documents.some(d=>d.id===v[0].documentId&&d.version===v[0].documentVersion&&['received','corrected'].includes(d.status)&&!d.deletedAt&&!source.documents.some(n=>n.supersedesId===d.id&&!n.deletedAt))){pending.push('capital-short-current-source');continue;}}
      const views=source.reviewedIraIncomeViews?.filter(v=>v.movementId===m.id&&v.movementVersion===m.version)??[],view=views[0];
      const grossCeiling=activity==='ordinary-retirement'&&views.length===1&&view.taxableCents===m.grossCents&&view.withheldCents===m.withholdingCents&&validMoney(view.grossCents)&&source.documents.some(d=>d.id===view.documentId&&d.version===view.documentVersion&&!d.deletedAt)?view.grossCents:m.grossCents;
      if(!validMoney(m.grossCents)||!validMoney(m.withholdingCents)||!validMoney(grossCeiling)||m.withholdingCents>grossCeiling){pending.push(`gross-withholding:${m.id}`);continue;}
      bucket.grossCents=add(bucket.grossCents,m.grossCents);bucket.withheldCents=add(bucket.withheldCents,m.withholdingCents);
      eligible.set(m.id,{version:m.version,gross:m.grossCents,withheld:m.withholdingCents});
    }else{
      if(activity==='salary'||activity==='pension'||activity==='ordinary-retirement'||activity==='ordinary-capital'||review.useKind==='personal')continue;
      const stamp=decisions.get(`deducible-version:${m.id}`);
      if(stamp!==deductionApprovalStamp(m.version,review.id,review.version)){pending.push(`expense-approval:${m.id}`);continue;}
      if(decisions.get(`deducible:${m.id}`)===false)continue;
      const bps=review.useKind==='business'?10000:review.useKind==='mixed'?review.businessBps:null;
      if(review.classification!=='expense_review'||decisions.get(`deducible:${m.id}`)!==true||!validMoney(m.amountCents)||bps===null||!Number.isInteger(bps)||bps<=0||bps>10000||(review.useKind==='mixed'&&(bps===10000||!review.notes.trim()))){pending.push(`expense-review:${m.id}`);continue;}
      // Preserve exact fractions instead of selecting an unverified official rounding policy.
      const product=BigInt(m.amountCents)*BigInt(bps);
      if(product%10000n!==0n){pending.push(`expense-fractional-cent:${m.id}`);continue;}
      const treatment=choices[0].expenseTreatment??'operating';
      if(!['operating','inventory','capital'].includes(treatment)){pending.push(`expense-treatment:${m.id}`);continue;}
      const share=Number(product/10000n);
      if(treatment==='operating')bucket.reviewedExpenseCents=add(bucket.reviewedExpenseCents,share);
      else deferredCosts.push({movementId:m.id,movementVersion:m.version,activity,treatment,cents:share});
    }
    bucket.movementIds.push(m.id);bucket.operatingNetCents=bucket.grossCents-bucket.reviewedExpenseCents;buckets.set(activity,bucket);
  }
  for(const s of source.statements){
    if(s.year===2026&&s.status==='pending')pending.push(`statement-review:${s.id}`);
  }
  const active=source.statements.filter(s=>s.year===2026&&['received','corrected'].includes(s.status)&&!source.statements.some(next=>next.year===2026&&['received','corrected'].includes(next.status)&&next.supersedesId===s.id));
  const reconciliations: {statementId:string;status:'matched'|'pending';grossCents:number;withheldCents:number}[]=[];
  const linkedTo=new Map<string,number>();
  for(const s of active)for(const l of source.links.filter(l=>l.statementId===s.id))linkedTo.set(l.movementId,(linkedTo.get(l.movementId)??0)+1);
  for(const s of active){
    let gross=0,withheld=0,ok=validMoney(s.grossCents)&&validMoney(s.withheldCents);
    if(s.documentId&&!source.documents.some(d=>d.id===s.documentId&&d.version===s.documentVersion))ok=false;
    const links=source.links.filter(l=>l.statementId===s.id);if(!links.length)ok=false;
    for(const l of links){const m=eligible.get(l.movementId);if(!m||m.version!==l.movementVersion||linkedTo.get(l.movementId)!==1){ok=false;continue;}gross=add(gross,m.gross);withheld=add(withheld,m.withheld);}
    ok=ok&&gross===s.grossCents&&withheld===s.withheldCents;
    if(!ok)pending.push(`statement-reconciliation:${s.id}`);
    reconciliations.push({statementId:s.id,status:ok?'matched':'pending',grossCents:gross,withheldCents:withheld});
  }
  const activities=[...buckets.values()];
  const totals=activities.reduce((t,b)=>({grossCents:add(t.grossCents,b.grossCents),reviewedExpenseCents:add(t.reviewedExpenseCents,b.reviewedExpenseCents),withheldCents:add(t.withheldCents,b.withheldCents)}),{grossCents:0,reviewedExpenseCents:0,withheldCents:0});
  return {year:2026,activities,totals,reconciliations,deferredCosts,pending:[...new Set(pending)],productionEnabled:false as const,filingReady:false as const,
    officialTransfers:null,finalAmountCents:null,
    remaining:['A/A1 eligibility and personal deductions','B/B2 credits and payment treatment','C foreign credit limitations','CT 2026 verified parameters','H/IE pension and exempt income','J–N inventory, depreciation and loss treatment','O/P/X applicability','2026 official mappings and rounding','owner approval']};
}

/** Connect reviewed workpapers to the existing laboratory core without inferring tax bases.
 * A reviewer must supply taxable/alternative bases, exemptions and eligibility separately.
 */
export function simulatePr2026FromWorkpaper(workpaper:ReturnType<typeof preparePr2026AnnexWorkpaper>, facts:Omit<CoreCandidateInput,'year'|'grossForReduction'> & {grossBasisMatchesLedger:boolean;verifiedNoTaxableIncome?:boolean;deferredAdjustmentsReviewed?:boolean;reviewedGrossForReduction?:ConfirmedMoney}) {
  if(workpaper.pending.length||facts.grossBasisMatchesLedger!==true||(workpaper.activities.length===0&&facts.verifiedNoTaxableIncome!==true)||(workpaper.deferredCosts.length&&facts.deferredAdjustmentsReviewed!==true)||(workpaper.activities.some(a=>a.activity==='pension')&&facts.reviewedGrossForReduction?.verified!==true))return {status:'pending' as const,pending:[...workpaper.pending,'review-ledger-and-gross-basis'],productionEnabled:false as const,filingReady:false as const,finalAmountCents:null};
  return simulatePrCoreCandidate({...facts,year:2026,grossForReduction:facts.reviewedGrossForReduction??{cents:workpaper.totals.grossCents,verified:true}});
}
