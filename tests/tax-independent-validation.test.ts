import {expect,it} from 'vitest';
import {regularTax2025,evaluateClosure,emptyClosure,questions} from '../src/modules/planilla/engine';
// Literal expectations from Hacienda instructions 2025, 1 Apr 2026, printed pp20–21.
// Laboratory cents; does not certify official rounding or eligibility of schedules.
it.each([[900000,0],[900100,7],[2500000,112000],[4150000,343000],[6150000,843000],[10000000,2113500]])('regular tax literal fixture net %i => %i cents',(net,tax)=>expect(regularTax2025(net)).toBe(tax));
it.each([[10000000,1838160],[10000100,1898131]])('checks gross threshold independently %i => %i cents',(salary,expected)=>{const c=emptyClosure(2025);c.answers=Object.fromEntries(questions.map(([k])=>[k,'yes'])) as typeof c.answers;c.salaryCents=salary;c.withheldCents=0;expect(evaluateClosure(c).fields.find(f=>f.id==='17')?.valueCents).toBe(expected);});
it('does not silently inherit a catalog for 2026 or invent missing credits',()=>{const c=emptyClosure(2026);c.salaryCents=5000000;c.withheldCents=0;c.answers=Object.fromEntries(questions.map(([k])=>[k,'yes'])) as typeof c.answers;const r=evaluateClosure(c);expect(r.calculationAvailable).toBe(false);expect(r.finalAmountCents).toBeNull();expect(r.fields.find(f=>f.id==='27C')?.valueCents).toBeNull();});
