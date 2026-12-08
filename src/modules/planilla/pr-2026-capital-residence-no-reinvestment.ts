import type {TaxSnapshot} from '../tax/types';
export const PR_2026_RESIDENCE_REINVESTMENT_WINDOW={years:2,section:'1034.04(m)(1)–(4)',treatment:'documented-no-replacement-and-no-intent-at-review'} as const;
export type ResidenceNoReinvestment2026={documentId:string;documentVersion:number;reviewedThroughDate:string;noEligibleReplacementInPriorWindowReviewed:boolean;noEligibleReplacementThroughReviewReviewed:boolean;noReplacementIntendedInFollowingWindowReviewed:boolean;completeWindowAndRevisitIfFactsChangeReviewed:boolean};
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
/** No numeric replacement cost is inferred. The taxpayer documents actual facts
 * and current intent; a later qualifying purchase requires a new review. */
export function verifyResidenceNoReinvestment2026(source:TaxSnapshot,proof:ResidenceNoReinvestment2026,soldOn:string){
 const pending:string[]=[],windowStart=String(Number(soldOn.slice(0,4))-PR_2026_RESIDENCE_REINVESTMENT_WINDOW.years)+soldOn.slice(4),windowEnd=String(Number(soldOn.slice(0,4))+PR_2026_RESIDENCE_REINVESTMENT_WINDOW.years)+soldOn.slice(4);
 if(source.year!==2026||!date(soldOn)||!soldOn.startsWith('2026-')||!date(windowStart)||!date(windowEnd)||!date(proof.reviewedThroughDate)||proof.reviewedThroughDate<soldOn||proof.reviewedThroughDate>windowEnd)pending.push('capital-home-no-reinvestment-period');
 if(proof.noEligibleReplacementInPriorWindowReviewed!==true||proof.noEligibleReplacementThroughReviewReviewed!==true||proof.noReplacementIntendedInFollowingWindowReviewed!==true||proof.completeWindowAndRevisitIfFactsChangeReviewed!==true)pending.push('capital-home-no-reinvestment-facts');
 const ds=source.documents.filter(d=>d.id===proof.documentId&&!d.deletedAt),d=ds[0];if(ds.length!==1||d.version!==proof.documentVersion||!['received','corrected'].includes(d.status)||source.documents.some(d=>d.supersedesId===proof.documentId&&!d.deletedAt))pending.push('capital-home-no-reinvestment-current-document');
 return {pending:[...new Set(pending)],windowStart,windowEnd,financialWrites:false as const};
}
export function residenceNoReinvestmentTemplate2026():ResidenceNoReinvestment2026{return {documentId:'',documentVersion:0,reviewedThroughDate:'',noEligibleReplacementInPriorWindowReviewed:false,noEligibleReplacementThroughReviewReviewed:false,noReplacementIntendedInFollowingWindowReviewed:false,completeWindowAndRevisitIfFactsChangeReviewed:false};}
export function resetResidenceNoReinvestment2026(proof:ResidenceNoReinvestment2026):ResidenceNoReinvestment2026{return {...residenceNoReinvestmentTemplate2026(),documentId:proof.documentId,documentVersion:proof.documentVersion,reviewedThroughDate:proof.reviewedThroughDate};}
export function changeResidenceNoReinvestmentDocument2026(proof:ResidenceNoReinvestment2026,id:string,version:number):ResidenceNoReinvestment2026{return {...resetResidenceNoReinvestment2026(proof),documentId:id,documentVersion:version};}
export function changeResidenceNoReinvestmentDate2026(proof:ResidenceNoReinvestment2026,value:string):ResidenceNoReinvestment2026{return proof.reviewedThroughDate===value?{...proof}:{...resetResidenceNoReinvestment2026(proof),reviewedThroughDate:value};}
