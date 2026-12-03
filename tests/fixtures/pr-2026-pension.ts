import {cents} from '../../src/core/money';
import type {LedgerMovement} from '../../src/modules/money/types';
import type {TaxSnapshot,TaxEntry} from '../../src/modules/tax/types';
import type {ActivityAssignment} from '../../src/modules/planilla/pr-2026-annex-workpaper';
import type {PensionReviewFacts} from '../../src/modules/planilla/pr-2026-pensions';
export const known2026=(cents:number)=>({cents,verified:true});
export const fixtureMovement2026=(id:string,gross:number,withheld=0,kind:'income'|'expense'='income'):LedgerMovement=>({id,kind,amountCents:cents(gross-withheld),grossCents:kind==='income'?cents(gross):null,withholdingCents:kind==='income'?cents(withheld):null,date:'2026-06-01',version:1,deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,idempotencyKey:id,currency:'USD',description:'Ficticio',categoryId:null,paymentMethod:'bank',taxReview:true,useKind:'personal',createdAt:'2026-06-01',updatedAt:'2026-06-01'});
export const fixtureReview2026=(id:string,classification:TaxEntry['classification']='other_income'):TaxEntry=>({id:'r-'+id,movementId:id,year:2026,documentId:null,classification,useKind:classification==='expense_review'?'business':'personal',businessBps:classification==='expense_review'?10000:null,status:'received',notes:'Revisado',sourceVersion:1,version:1});
export function pensionFixture2026(){
 const source:TaxSnapshot={year:2026,profile:null,movements:[fixtureMovement2026('p1',2000000,200000),fixtureMovement2026('p2',1000000,200000)],entries:[fixtureReview2026('p1'),fixtureReview2026('p2')],statements:[],links:[],documents:[]};
 const assignments:ActivityAssignment[]=source.movements.map(m=>({movementId:m.id,movementVersion:1,activity:'pension'}));
 const pensions:PensionReviewFacts={year:2026,completeReceiptsReviewed:true,ordinaryNonMilitaryScopeReviewed:true,persons:[{id:'person',birthDate:'1966-12-31',participantOnlyReviewed:true}],receipts:source.movements.map(m=>({movementId:m.id,movementVersion:1,personId:'person',payerId:'payer-'+m.id,source:'pr-government',form:'lifetime',separationFromEmploymentReviewed:true,eligibilityReviewed:true,taxFreeCostRecovery:known2026(0)}))};
 const deductions={exemptions:{status:'individual' as const,fullDependents:0,sharedDependents:0,qualifyingVeterans:0,eligibilityReviewed:true},medical:{adjustedGrossIncome:known2026(1500000),unreimbursedEligibleExpenses:known2026(0)},ira:{taxpayers:[],contributions:[]}};
 const facts={fullYearPrResident:true,scopeReviewed:true,adjustedGrossIncome:known2026(1500000),otherAllowedPersonalDeductions:known2026(0),grossBasisMatchesLedger:true,onlySalaryOrQualifyingPension:true,alternativeNet:null,regularForeignCredit:known2026(0),alternativeForeignCredit:null};
 return {source,assignments,pensions,deductions,facts};
}
