import type {TaxSnapshot} from '../tax/types';
import {reviewedAutomobileDepreciation2026,type AutomobileReview2026} from './pr-2026-vehicle-depreciation';
import type {ConfirmedMoney} from './pr-core-candidate';
import {PR_2026_BUSINESS_RULES as rules} from './pr-2026-business-rules';
import {candidateStatus,exact,money,safe,rational,minimum,minus,type Rational} from './pr-2026-exact';

export type InventoryFacts={
 year:number;businessId:string;industry:'reseller'|'services'|'manufacturing'|'agriculture';
 method:'FIFO'|'weighted-average'|'LIFO'|'retail';methodConsistencyReviewed:boolean;
 ownershipAndCountReviewed:boolean;noConsignmentOrWriteDowns:boolean;
 opening:ConfirmedMoney;closing:ConfirmedMoney;purchases:ConfirmedMoney;
 purchaseReturns:ConfirmedMoney;purchaseDiscounts:ConfirmedMoney;
 freightIn:ConfirmedMoney;insuranceIn:ConfirmedMoney;importDuties:ConfirmedMoney;
 /** Reported separately and deliberately excluded from inventory cost. */
 ivuOnPurchases:ConfirmedMoney;
};
export function candidateInventory2026(f:InventoryFacts){
 const pending:string[]=[];
 if(f.year!==2026)pending.push('inventory-year');
 if(!f.businessId.trim()||f.industry!=='reseller')pending.push('inventory-industry-scope');
 if(!['FIFO','weighted-average'].includes(f.method)||!f.methodConsistencyReviewed)pending.push('inventory-method-review');
 if(!f.ownershipAndCountReviewed||!f.noConsignmentOrWriteDowns)pending.push('inventory-ownership-or-special-adjustments');
 const names=['opening','closing','purchases','purchaseReturns','purchaseDiscounts','freightIn','insuranceIn','importDuties','ivuOnPurchases'] as const;
 const amounts={} as Record<typeof names[number],bigint>;
 for(const key of names){if(f[key].verified!==true)pending.push(`inventory-${key}`);else amounts[key]=money(f[key].cents);}
 const base={...candidateStatus,ruleVersion:rules.id,businessId:f.businessId,pending,costOfGoodsSoldCents:null as number|null,availableForSaleCents:null as number|null,ledgerAcquisitionsCents:null as number|null,ivuExcludedCents:null as number|null};
 if(pending.length)return base;
 if(amounts.purchaseReturns+amounts.purchaseDiscounts>amounts.purchases){pending.push('inventory-returns-exceed-purchases');return base;}
 const additions=amounts.purchases-amounts.purchaseReturns-amounts.purchaseDiscounts+amounts.freightIn+amounts.insuranceIn+amounts.importDuties;
 const available=amounts.opening+additions;
 if(amounts.closing>available){pending.push('inventory-closing-exceeds-available');return base;}
 return {...base,costOfGoodsSoldCents:safe(available-amounts.closing),availableForSaleCents:safe(available),
  // Acquisition debits are reconciled before separate supplier credits/discounts.
  ledgerAcquisitionsCents:safe(amounts.purchases+amounts.freightIn+amounts.insuranceIn+amounts.importDuties+amounts.ivuOnPurchases),ivuExcludedCents:safe(amounts.ivuOnPurchases)};
}

export type DepreciationAsset={
 id:string;businessId:string;year:number;
 classification:keyof typeof rules.depreciation.recoveryYears|'automobile'|'residentialRental'|'otherRealProperty'|'land'|'unknown';
 automobileReview?:AutomobileReview2026;
 propertyReview?:{classificationTaxableUseAndLandExclusionReviewed:boolean;noPersonalUseConversionOrSpecialRegimeReviewed:boolean};
 method:'straight-line'|'small-business-two-year'|'computer-immediate'|'accelerated';
 acquiredOn:string;placedInServiceOn:string;disposedOn:string|null;
 /** Full reviewed original depreciable basis, without land; prior is the business deduction. */
 basis:ConfirmedMoney;priorBusinessDepreciation:ConfirmedMoney;priorThroughYear:number;
 businessUseBps:number;stableBusinessUseReviewed:boolean;basisAndClassificationReviewed:boolean;
 ordinaryIndividualScopeReviewed:boolean;noSpecialDecreeOrRelatedParty:boolean;
 electionReviewed:boolean;grossIncome:ConfirmedMoney;turnover:ConfirmedMoney;
 computerNewAndInstalledInYear:boolean;
};
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function candidateDepreciation2026(a:DepreciationAsset,source?:TaxSnapshot){
 const pending:string[]=[];
 const base={...candidateStatus,ruleVersion:rules.id,assetId:a.id,businessId:a.businessId,pending,deduction:null as ReturnType<typeof exact>|null,remainingBasis:null as ReturnType<typeof exact>|null};
 if(a.year!==2026||!a.id.trim()||!a.businessId.trim())pending.push('asset-identity-year');
 if(!validDate(a.acquiredOn)||!validDate(a.placedInServiceOn)||a.acquiredOn>a.placedInServiceOn||a.acquiredOn<'2011-01-01'||a.placedInServiceOn>'2026-12-31')pending.push('asset-acquisition-service-dates');
 if(a.disposedOn!==null)pending.push('asset-disposal-review');
 const real=a.classification==='residentialRental'||a.classification==='otherRealProperty';
 if(real&&(!a.propertyReview?.classificationTaxableUseAndLandExclusionReviewed||!a.propertyReview.noPersonalUseConversionOrSpecialRegimeReviewed||a.businessUseBps!==10000||a.method!=='straight-line'))pending.push('asset-real-property-qualification');
 if(a.classification==='automobile'&&a.method!=='straight-line')pending.push('asset-automobile-method');
 if(!a.ordinaryIndividualScopeReviewed||!a.noSpecialDecreeOrRelatedParty||!a.basisAndClassificationReviewed||!a.stableBusinessUseReviewed)pending.push('asset-eligibility-basis-and-use');
 if(!Number.isInteger(a.businessUseBps)||a.businessUseBps<0||a.businessUseBps>10000)pending.push('asset-business-share');
 if(a.basis.verified!==true||a.priorBusinessDepreciation.verified!==true||a.priorThroughYear!==2025)pending.push('asset-reviewed-basis-history');
 if(!['straight-line','small-business-two-year','computer-immediate'].includes(a.method))pending.push('asset-method-not-supported');
 if(!['computer','tools','furniture','manufacturing10','manufacturing15','manufacturing20','automobile','residentialRental','otherRealProperty'].includes(a.classification))pending.push('asset-classification-not-supported');
 if(pending.length)return base;
 if(a.classification==='automobile'){if(a.placedInServiceOn.startsWith('2026-')&&a.priorBusinessDepreciation.cents!==0)return {...base,pending:['asset-prior-before-service']};return reviewedAutomobileDepreciation2026(source,a);}
 const basis=money(a.basis.cents),prior=money(a.priorBusinessDepreciation.cents);
 const share=rational(basis*BigInt(a.businessUseBps),10000n);
 if(prior*share.d>share.n){pending.push('asset-prior-exceeds-business-basis');return base;}
 if(a.placedInServiceOn.startsWith('2026-')&&prior!==0n){pending.push('asset-prior-before-service');return base;}
 const remaining=minus(share,rational(prior));
 let deduction:Rational;
 if(a.method==='computer-immediate'){
  if(a.classification!=='computer'||!a.electionReviewed||!a.computerNewAndInstalledInYear||!a.acquiredOn.startsWith('2026-')||!a.placedInServiceOn.startsWith('2026-')||prior!==0n||!a.grossIncome.verified){pending.push('asset-computer-election');return base;}
  if(money(a.grossIncome.cents)>=BigInt(rules.depreciation.computerImmediateGrossExclusiveCapCents)){pending.push('asset-computer-gross-threshold');return base;}
  deduction=share;
 }else{
  let years:number=real?(a.classification==='residentialRental'?rules.depreciation.realProperty.residentialYears:rules.depreciation.realProperty.otherYears):rules.depreciation.recoveryYears[a.classification as keyof typeof rules.depreciation.recoveryYears];
  if(a.method==='small-business-two-year'){
   if(!a.electionReviewed||!a.turnover.verified||['computer','automobile'].includes(a.classification)){pending.push('asset-two-year-election');return base;}
   if(money(a.turnover.cents)>BigInt(rules.depreciation.smallBusinessTurnoverCapCents)){pending.push('asset-two-year-turnover-threshold');return base;}
   years=rules.depreciation.smallBusinessElectionYears;
  }
  const first=a.placedInServiceOn.startsWith('2026-'),half=first?2n:1n;
  deduction=real?minimum(rational(share.n*BigInt(first?25-2*Number(a.placedInServiceOn.slice(5,7)):24),share.d*BigInt(years)*24n),remaining):minimum(rational(share.n,share.d*BigInt(years)*half),remaining);

 }
 return {...base,deduction:exact(deduction),remainingBasis:exact(minus(remaining,deduction))};
}

export type BusinessProfit={id:string;netCents:number;verified:boolean};
/** Current-year principal loss can offset other reviewed business profits, never salary/pension.
 * Secondary losses remain attached to their own business. No ownership/disposition cases.
 */
export function candidateCurrentLosses2026(f:{year:number;scopeReviewed:boolean;principalId:string;businesses:BusinessProfit[];salaryAndPension:ConfirmedMoney}){
 const pending:string[]=[],seen=new Set<string>();
 const base={...candidateStatus,ruleVersion:rules.id,pending,businessIncomeCents:null as number|null,salaryAndPensionCents:null as number|null,principalLossUsedCents:null as number|null,carryforward:[] as {businessId:string;cents:number;kind:'principal'|'secondary';expiresYear:number|null}[]};
 if(f.year!==2026||!f.scopeReviewed||!f.principalId||f.businesses.filter(b=>b.id===f.principalId).length!==1)pending.push('loss-scope-and-principal');
 if(!f.salaryAndPension.verified)pending.push('loss-salary-pension-review');else money(f.salaryAndPension.cents);
 for(const b of f.businesses){if(!b.id.trim()||seen.has(b.id)||!b.verified||!Number.isSafeInteger(b.netCents))pending.push(`loss-business:${b.id}`);seen.add(b.id);}
 if(pending.length)return base;
 const principal=f.businesses.find(b=>b.id===f.principalId)!;
 const positives=f.businesses.reduce((n,b)=>n+(b.netCents>0?BigInt(b.netCents):0n),0n);
 const loss=principal.netCents<0?-BigInt(principal.netCents):0n;
 const used=loss<positives?loss:positives;
 const carryforward=f.businesses.filter(b=>b.netCents<0).map(b=>({businessId:b.id,cents:safe(-BigInt(b.netCents)-(b.id===principal.id?used:0n)),kind:b.id===principal.id?'principal' as const:'secondary' as const,expiresYear:b.id===principal.id?2026+rules.losses.principalCarryYears:null}));
 return {...base,businessIncomeCents:safe(positives-used),salaryAndPensionCents:f.salaryAndPension.cents,principalLossUsedCents:safe(used),carryforward};
}

/** Single-origin ordinary carryforward or explicitly reviewed COVID-2020 principal residual.
 * Separate from secondary excess expenses; historical carryback use must be included.
 * No copying 2025's reviewer-supplied expiration or treating every loss as nonexpiring.
 */
export function candidatePriorLoss2026(f:{year:number;businessId:string;scopeReviewed:boolean;kind:'principal'|'secondary';originYear:number;original:ConfirmedMoney;previouslyUsed:ConfirmedMoney;adjustments:ConfirmedMoney;reviewedNetBasis:ConfirmedMoney;incomeBusinessId:string;covid2020?:{pandemicOriginReviewed:boolean;noPre2020RemainingReviewed:boolean;carrybackAndLaterUseIncludedReviewed:boolean}}){
 const pending:string[]=[];
 const base={...candidateStatus,ruleVersion:rules.id,pending,deduction:null as ReturnType<typeof exact>|null,remaining:null as ReturnType<typeof exact>|null,expiresYear:null as number|null};
 if(f.year!==2026||!f.scopeReviewed||!f.businessId.trim()||!['principal','secondary'].includes(f.kind))pending.push('prior-loss-scope');
 const covid=f.originYear===2020&&f.kind==='principal'&&f.covid2020?.pandemicOriginReviewed===true&&f.covid2020.noPre2020RemainingReviewed===true&&f.covid2020.carrybackAndLaterUseIncludedReviewed===true;
 if(!Number.isInteger(f.originYear)||((f.originYear<2021||f.originYear>2025)&&!covid))pending.push('prior-loss-origin-special-review');
 for(const [key,v] of Object.entries({original:f.original,previouslyUsed:f.previouslyUsed,adjustments:f.adjustments,reviewedNetBasis:f.reviewedNetBasis})){if(!v.verified)pending.push(`prior-loss-${key}`);else money(v.cents);}
 if(f.businessId!==f.incomeBusinessId)pending.push('prior-loss-same-business-required');
 if(pending.length)return base;
 const original=money(f.original.cents),used=money(f.previouslyUsed.cents),adjustments=money(f.adjustments.cents);
 if(used+adjustments>original){pending.push('prior-loss-history-mismatch');return base;}
 const available=rational(original-used-adjustments);
 const basis=money(f.reviewedNetBasis.cents);
 const cap=f.kind==='principal'&&!covid?rational(basis*BigInt(rules.losses.principalCapBps),10000n):rational(basis);
 const deduction=minimum(available,cap);
 return {...base,deduction:exact(deduction),remaining:exact(minus(available,deduction)),expiresYear:f.kind==='principal'?f.originYear+rules.losses.principalCarryYears:null};
}
