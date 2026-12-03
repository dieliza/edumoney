import {marriedFixture2026 as base,k,doc} from './pr-2026-married';
import {fixtureMovement2026 as move,fixtureReview2026 as review} from './pr-2026-pension';
import {deductionApprovalStamp} from '../../src/modules/planilla/annual-snapshot';
export function marriedBusinessFixture2026(){
 const i=base();
 i.joint.marriedBusinesses={year:2026,filers:['a','b'],completeSoleOwnerSourcesAndNoSpecialAllocationReviewed:true,people:[],movements:[]};
 for(const [id,gross,cost] of [['a',1000000,200000],['b',500000,100000]] as const){
  const sales='sales-'+id,expense='expense-'+id;
  i.joint.source.movements.push(move(sales,gross),move(expense,cost,0,'expense'));
  i.joint.source.entries.push(review(sales),review(expense,'expense_review'));
  i.joint.source.documents.push(doc('proof-'+sales));
  i.joint.assignments.push({movementId:sales,movementVersion:1,activity:'M'},{movementId:expense,movementVersion:1,activity:'M'});
  i.joint.answers??=[];i.joint.answers.push({clave:'deducible:'+expense,valor:true},{clave:'deducible-version:'+expense,valor:deductionApprovalStamp(1,'r-'+expense,1)});
  i.joint.marriedBusinesses.people.push({filerId:id,adjustments:{completeOrdinarySourcesReviewed:true,principalId:'business-'+id,businesses:[{id:'business-'+id,activity:'M',inventory:null,assets:[]}]}});
  for(const movementId of [sales,expense])i.joint.marriedBusinesses.movements.push({movementId,movementVersion:1,businessId:'business-'+id,filerId:id,ownershipReviewed:true});
  i.facts.incomes.push({movementId:sales,movementVersion:1,documentId:'proof-'+sales,documentVersion:1,certificateLineId:'sales',kind:'business',ownerId:id,taxableAgi:k(gross),taxYearNatureAndNoPreferentialRateReviewed:true});
 }
 i.joint.facts.adjustedGrossIncome=k(6200000);i.joint.deductions.medical.adjustedGrossIncome=k(6200000);i.joint.facts.onlySalaryOrQualifyingPension=false;i.joint.facts.alternativeNet=k(5500000);i.joint.facts.alternativeForeignCredit=k(0);
 i.facts.people[0].alternativeNet=k(3450000);i.facts.people[1].alternativeNet=k(2050000);for(const p of i.facts.people)p.alternativeForeignCredit=k(0);
 return i;
}
