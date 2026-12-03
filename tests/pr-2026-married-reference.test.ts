import {it,expect} from 'vitest';
import {marriedFixture2026,k,x} from './fixtures/pr-2026-married';
import {marriedBusinessFixture2026} from './fixtures/pr-2026-married-business';
import {preparePr2026MarriedCase as prepare} from '../src/modules/planilla/pr-2026-married';
/** Literal hand-worked references, not generated from the engine's rule constants.
 * Sources and arithmetic are in MARRIED_VALIDATION.md. No SURI certification claimed.
 */
function business(grossA:number,grossB=0){
 const i=marriedFixture2026();i.joint.marriedBusinesses={year:2026,filers:['a','b'],completeSoleOwnerSourcesAndNoSpecialAllocationReviewed:true,people:[],movements:[]};
 for(let n=0;n<2;n++){
  const id=n?'b':'a',gross=n?grossB:grossA,m=i.joint.source.movements[n];
  m.grossCents=gross as never;m.amountCents=gross as never;m.withholdingCents=0 as never;i.joint.source.entries[n].classification='other_income';i.joint.assignments[n].activity='M';
  i.facts.incomes[n].kind='business';i.facts.incomes[n].taxableAgi=k(gross);
  i.joint.marriedBusinesses.people.push({filerId:id,adjustments:{completeOrdinarySourcesReviewed:true,principalId:'business-'+id,businesses:[{id:'business-'+id,activity:'M',inventory:null,assets:[]}]}});
  i.joint.marriedBusinesses.movements.push({movementId:m.id,movementVersion:1,businessId:'business-'+id,filerId:id,ownershipReviewed:true});
  i.facts.people[n].alternativeNet=k(Math.max(0,gross-350000));i.facts.people[n].alternativeForeignCredit=k(0);
 }
 i.joint.facts.adjustedGrossIncome=k(grossA+grossB);i.joint.deductions.medical.adjustedGrossIncome=k(grossA+grossB);i.joint.facts.onlySalaryOrQualifyingPension=false;i.joint.facts.alternativeNet=k(Math.max(0,grossA+grossB-700000));i.joint.facts.alternativeForeignCredit=k(0);
 return i;
}
const references=[
 {name:'9000 net',gross:1250000,net:900000,table:0,tax:x(0)},
 {name:'25000 net',gross:2850000,net:2500000,table:112000,tax:x(103040)},
 {name:'41500 net',gross:4500000,net:4150000,table:343000,tax:x(315560)},
 {name:'61500 net',gross:6500000,net:6150000,table:843000,tax:x(775560)},
 {name:'100000 gross',gross:10000000,net:9650000,table:1998000,tax:x(1838160)},
 {name:'100001 gross exact fraction',gross:10000100,net:9650100,table:1998033,tax:{numerator:'37962627',denominator:'20'}},
 {name:'500000 net gradual threshold',gross:50350000,net:50000000,table:15313500,tax:x(14547825)},
 {name:'500001 net gradual increment',gross:50350100,net:50000100,table:15313533,tax:{numerator:'145478611',denominator:'10'}},
];
for(const r of references)it('official table reference: '+r.name,()=>{const i=business(r.gross),out=prepare(i.joint,i.facts);expect(out.pending).toEqual([]);expect(out.columns[0].taxableNet).toEqual(x(r.net));expect(out.columns[0].core?.exact.regularTable).toEqual(x(r.table));expect(out.columns[0].core?.exact.regularAfterReduction).toEqual(r.tax);expect(out.combinedLiabilityBeforeOtherCredits).toEqual(r.tax);expect(out.productionEnabled).toBe(false);expect(out.finalAmountCents).toBeNull();});
it('uses the larger per-person alternative liability with a separately reviewed basis',()=>{const i=business(3000000);i.facts.people[0].alternativeNet=k(15000000);const r=prepare(i.joint,i.facts);expect(r.pending).toEqual([]);expect(r.columns[0].core?.exact.regularNet).toEqual(x(122360));expect(r.columns[0].core?.exact.alternativeNet).toEqual(x(750000));expect(r.combinedLiabilityBeforeOtherCredits).toEqual(x(750000));});
it('CO and separate preserve the same ordinary business bases while only CO sums tax',()=>{const i=business(6500000,2850000),co=prepare(i.joint,i.facts);i.facts.mode='separate';const separate=prepare(i.joint,i.facts);expect(co.pending).toEqual([]);expect(separate.pending).toEqual([]);expect(separate.columns.map(c=>c.core?.exact)).toEqual(co.columns.map(c=>c.core?.exact));expect(co.combinedLiabilityBeforeOtherCredits).toEqual(x(878600));expect(separate.combinedLiabilityBeforeOtherCredits).toBeNull();});
it('separate returns apply losses only within their owner and keep wages intact',()=>{const i=marriedBusinessFixture2026();i.facts.mode='separate';i.joint.source.movements.find(m=>m.id==='expense-a')!.amountCents=1500000 as never;i.joint.facts.adjustedGrossIncome=k(5400000);i.joint.deductions.medical.adjustedGrossIncome=k(5400000);const r=prepare(i.joint,i.facts);expect(r.pending).toEqual([]);expect(r.columns.map(c=>c.adjustedGrossIncome)).toEqual([x(3000000),x(2400000)]);expect(r.workpaper.marriedBusinesses?.byFiler[0].result.losses?.carryforward[0].cents).toBe(500000);expect(r.combinedLiabilityBeforeOtherCredits).toBeNull();});
it('a secondary loss cannot silently become a verified combined household result',()=>{const i=marriedBusinessFixture2026();i.joint.marriedBusinesses!.people[0].adjustments.principalId='missing';i.joint.source.movements.find(m=>m.id==='expense-a')!.amountCents=1500000 as never;const r=prepare(i.joint,i.facts);expect(r.pending).toContain('married-business-cross-spouse-loss-coordination-review');expect(r.columns).toEqual([]);});
