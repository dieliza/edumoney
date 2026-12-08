import type {TaxSnapshot} from '../tax/types';
import type {IraHomeDeferral2026} from './pr-2026-ira-home-deferrals';
import {money} from './pr-2026-exact';
type Origin='current-year-withdrawal'|'certified-prior-year';
type FundingGroup={total:bigint;used:bigint;byOrigin:Record<Origin,bigint>;property:string;purpose:string;paidDate:string};
// Runtime-only evidence: serialized interview data cannot assert a coordinated total.
const evidence=new WeakMap<object,Map<string,FundingGroup>>();
const identity=(s:string)=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
export function iraHomeFundingDocumentKey2026(source:TaxSnapshot,r:IraHomeDeferral2026){const id=r.purpose==='construction'?r.constructionPaymentDocumentId:r.deedDocumentId,d=source.documents.find(d=>d.id===id&&!d.deletedAt);return d&&/^[a-f0-9]{64}$/i.test(d.sha256)?d.sha256.toLowerCase():id??'';}
/** Verifies the complete certified use, not another transfer. Each year still
 * validates its own source, dates, basis, prior return and disposition proof. */
export function coordinateIraHomeFunding2026(source:TaxSnapshot,rows:IraHomeDeferral2026[]){
 const pending:string[]=[],groups=new Map<string,FundingGroup>(),properties=new Map<string,IraHomeDeferral2026[]>();
 for(const r of rows){const origin=r.deferralOrigin??'current-year-withdrawal',purpose=r.purpose??'purchase',key=iraHomeFundingDocumentKey2026(source,r),property=identity(r.propertyRef);
  if(!['current-year-withdrawal','certified-prior-year'].includes(origin)||!['purchase','construction'].includes(purpose)||!key||!property||!r.certifiedGross.verified||!r.certifiedDeedIraTotal.verified){pending.push('IRA-home-prior-funding-proof');continue;}
  try{const gross=money(r.certifiedGross.cents),total=money(r.certifiedDeedIraTotal.cents),old=groups.get(key);if(gross<=0n||total<=0n||old&&(old.total!==total||old.property!==property||old.purpose!==purpose||old.paidDate!==r.paidDate)){pending.push('IRA-home-prior-funding-conflict');continue;}const group=old??{total,used:0n,byOrigin:{'current-year-withdrawal':0n,'certified-prior-year':0n},property,purpose,paidDate:r.paidDate};group.used+=gross;group.byOrigin[origin as Origin]+=gross;groups.set(key,group);properties.set(property,[...properties.get(property)??[],r]);}catch{pending.push('IRA-home-prior-funding-amounts');}
 }
 for(const g of groups.values())if(g.total!==g.used)pending.push('IRA-home-prior-funding-total');
 for(const rs of properties.values()){
  if(new Set(rs.map(r=>r.deferralOrigin??'current-year-withdrawal')).size<2)continue;
  const first=rs[0];
  for(const r of rs){if((r.purpose??'purchase')!==(first.purpose??'purchase')||r.noDispositionThroughTaxYearEndReviewed!==first.noDispositionThroughTaxYearEndReviewed)pending.push('IRA-home-prior-funding-property');
   if((r.purpose??'purchase')==='purchase'&&(r.paidDate!==first.paidDate||iraHomeFundingDocumentKey2026(source,r)!==iraHomeFundingDocumentKey2026(source,first)))pending.push('IRA-home-prior-funding-acquisition');
   if(!r.noDispositionThroughTaxYearEndReviewed){const a=r.dispositionReview,b=first.dispositionReview;if(!a||!b||a.date!==b.date||a.documentId!==b.documentId||a.documentVersion!==b.documentVersion||a.propertyTaxDocumentId!==b.propertyTaxDocumentId||a.propertyTaxDocumentVersion!==b.propertyTaxDocumentVersion||a.certifiedTaxablePropertyGain.cents!==b.certifiedTaxablePropertyGain.cents||a.certifiedTaxablePropertyGain.verified!==b.certifiedTaxablePropertyGain.verified||(a.propertyGainTreatment??'external-zero-review')!==(b.propertyGainTreatment??'external-zero-review')||a.propertyCapitalReview?.tradeId!==b.propertyCapitalReview?.tradeId)pending.push('IRA-home-prior-funding-disposition');}
  }
 }
 const token=Object.freeze({});if(!pending.length)evidence.set(token,groups);
 return {pending:[...new Set(pending)],coverage:pending.length?undefined:token};
}
export function matchesIraHomeFunding2026(token:unknown,origin:Origin,key:string,total:bigint,used:bigint){if(!token||typeof token!=='object')return false;const g=evidence.get(token)?.get(key);return !!g&&g.total===total&&g.used===total&&g.byOrigin[origin]===used;}
