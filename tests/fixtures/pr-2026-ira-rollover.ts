import {pensionFixture2026} from './pr-2026-pension';
import {doc} from './pr-2026-married';
import {emptyClosure} from '../../src/modules/planilla/engine';
import type {ReviewedCase2026} from '../../src/modules/planilla/pr-2026-reviewed-case';
import type {IraRollover2026} from '../../src/modules/planilla/pr-2026-ira-rollovers';
export function iraRolloverFixture2026(){
 const p=pensionFixture2026(),{source,...working}=p,c=emptyClosure(2026);
 source.documents.push(doc('rollover-proof'));
 source.ira={accounts:['origin','destination'].map(id=>({id,type:'pr_deductible',institution:'Institución ficticia '+id,opened:'2025-01-01',version:1,archived:false})),contributions:[{id:'reinvest',accountId:'destination',taxYear:2026,amountCents:500000,date:'2026-03-02',version:1,reversed:false}],withdrawals:[{id:'withdraw',accountId:'origin',amountCents:500000,date:'2026-01-01',version:1}],taxInputs:[],problems:[]};
 const row:IraRollover2026={id:'rollover',birthDate:'1960-01-01',birthAndDisbursementReviewed:true,institutionNamedDisbursementReviewed:false,taxpayerId:'a',withdrawalId:'withdraw',withdrawalVersion:1,contributionId:'reinvest',contributionVersion:1,documentId:'rollover-proof',documentVersion:1,certificateLineId:'rollover-one',sameOwnerQualifiedPrAccountsReviewed:true,completeGrossCashNoWithholdingOrSpecialEventReviewed:true,noOtherRolloverInPriorYearReviewed:true};
 const value:ReviewedCase2026={schemaVersion:1,working,iraRollovers:[row]};c.review2026=value;return {source,row,value,c};
}
