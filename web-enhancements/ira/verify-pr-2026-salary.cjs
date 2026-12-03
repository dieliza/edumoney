const assert=require('node:assert/strict');
const g=require('../funds-trial/host-graph.cjs')(process.argv[2]);
// The PDF dependency is unchanged by this release; use the same installed version
// when exercising the changed PDF renderer outside a browser's Metro runtime.
const cache=new Map([[923,{exports:require('pdf-lib')}]]);
function load(id){if(cache.has(id))return cache.get(id).exports;const d=g.defs.get(id);assert(d,'Missing module '+id);const module={exports:{}};cache.set(id,module);const factory=new Function('return ('+d.factory+')')();factory(globalThis,load,load,load,module,module.exports,d.deps);return module.exports;}
const {emptyClosure,evaluateClosure,questions}=load(972);
function fixture(year){const c=emptyClosure(year);for(const[id]of questions)c.answers[id]='yes';c.salaryCents=2800000;c.withheldCents=100000;c.sourceIds=['synthetic'];return c;}
const active=evaluateClosure(fixture(2026));assert.equal(active.calculationAvailable,true);assert.equal(active.fields.find(f=>f.id==='regularAfterReduction').valueCents,99820);assert.equal(active.finalAmountCents,null);assert(active.fields.every(f=>f.id!=='31'));console.log('PASS packaged 2026 salary estimate');
const excluded=fixture(2026);excluded.answers.individual='no';assert.equal(evaluateClosure(excluded).calculationAvailable,false);console.log('PASS packaged spouse case remains excluded');
const previous=evaluateClosure(fixture(2025));assert.equal(previous.fields.find(f=>f.id==='17').valueCents,99820);console.log('PASS packaged 2025 salary unchanged');
(async()=>{const {buildClosurePDF}=load(979);const c=fixture(2026),bytes=await buildClosurePDF(c,evaluateClosure(c));assert(bytes.length>1000);console.log('PASS packaged 2026 review PDF');})().catch(e=>{console.error(e);process.exitCode=1;});
