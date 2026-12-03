import {describe,it,expect} from 'vitest';
import {candidateForeignCredit2026 as foreign,candidateCreditsAndPayments2026 as settle,type ReviewedTaxCredit,type ReviewedTaxPayment} from '../src/modules/planilla/pr-2026-credits-payments';
const k=(cents:number)=>({cents,verified:true});
const x=(n:number)=>({numerator:String(n),denominator:'1'});
const foreignCase=()=>({year:2026,residentCitizenAndElectionReviewed:true,ordinaryScopeReviewed:true,taxBeforeCredit:{value:x(100000),verified:true},totalNet:k(1000000),foreignNet:k(400000),countries:[{country:'US',eligibleNet:k(300000),eligibleIncomeTax:k(50000)},{country:'ES',eligibleNet:k(100000),eligibleIncomeTax:k(5000)}]});
const credit=(id:string,cents:number,kind:ReviewedTaxCredit['kind']='nonrefundable'):ReviewedTaxCredit=>({id,evidenceId:'e-'+id,year:2026,amount:k(cents),kind,eligibilityAndLimitReviewed:true});
const payment=(id:string,cents:number):ReviewedTaxPayment=>({id,evidenceId:'e-'+id,year:2026,amount:k(cents),kind:'withholding',appliedToThisYearReviewed:true});
const settlement=()=>({year:2026,completeCreditsAndPaymentsReviewed:true,liabilityBeforeTheseCredits:{value:x(100000),verified:true},credits:[credit('a',20000)],payments:[payment('w',30000)]});
describe('2026 regular foreign credit candidate',()=>{
 it('limits each country then the overall credit, separately from CBA',()=>{const r=foreign(foreignCase());expect(r.credit).toEqual(x(35000));expect(r.overallLimit).toEqual(x(40000));expect(r.byCountry[0].limit).toEqual(x(30000));});
 it('retains rational foreign limits rather than rounding',()=>{const i=foreignCase();i.totalNet=k(3);i.foreignNet=k(1);i.countries=[{country:'US',eligibleNet:k(1),eligibleIncomeTax:k(100000)}];expect(foreign(i).credit).toEqual({numerator:'100000',denominator:'3'});});
 it('blocks duplicate countries and mismatched country net income',()=>{const i=foreignCase();i.countries.push(i.countries[0]);expect(foreign(i).credit).toBeNull();const j=foreignCase();j.foreignNet=k(500000);expect(foreign(j).credit).toBeNull();});
 it('requires positive total net, eligible income and affirmative residence/election review',()=>{const i=foreignCase();expect(foreign({...i,totalNet:k(0)}).credit).toBeNull();expect(foreign({...i,residentCitizenAndElectionReviewed:false}).credit).toBeNull();i.countries[0].eligibleIncomeTax.verified=false;expect(foreign(i).credit).toBeNull();});
});
describe('2026 B/B2 reviewed credits and payments',()=>{
 it('separates nonrefundable reductions from actual payments',()=>{const r=settle(settlement());expect(r.liabilityAfterNonrefundableCredits).toEqual(x(80000));expect(r.balanceDueCandidate).toEqual(x(50000));expect(r.overpaymentCandidate).toEqual(x(0));});
 it('does not refund an unused nonrefundable credit',()=>{const i=settlement();i.credits=[credit('a',200000)];i.payments=[];const r=settle(i);expect(r.overpaymentCandidate).toEqual(x(0));expect(r.unappliedNonrefundable).toEqual(x(100000));});
 it('distinguishes a refundable credit and actual overpayment while keeping final liquidation disabled',()=>{const i=settlement();i.credits.push(credit('ref',100000,'refundable'));const r=settle(i);expect(r.overpaymentCandidate).toEqual(x(50000));expect(r.finalAmountCents).toBeNull();expect(r.productionEnabled).toBe(false);});
 it('blocks an evidence document reused as both payment and credit',()=>{const i=settlement();i.payments[0].evidenceId=i.credits[0].evidenceId;expect(settle(i).paymentsCents).toBeNull();});
 it('requires eligibility, year allocation and complete records before settlement',()=>{const i=settlement();i.credits[0].eligibilityAndLimitReviewed=false;expect(settle(i).balanceDueCandidate).toBeNull();const j=settlement();j.payments[0].year=2025;expect(settle(j).balanceDueCandidate).toBeNull();expect(settle({...settlement(),completeCreditsAndPaymentsReviewed:false}).balanceDueCandidate).toBeNull();});
 it('retains fractional liability and rejects invalid monetary inputs',()=>{const i=settlement();i.liabilityBeforeTheseCredits.value={numerator:'1',denominator:'3'};i.payments=[];i.credits=[];expect(settle(i).balanceDueCandidate).toEqual({numerator:'1',denominator:'3'});i.payments=[payment('bad',-1)];expect(()=>settle(i)).toThrow();});
});
