const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),ts=require('typescript');
const g=require('../funds-trial/host-graph.cjs')(process.argv[2]);
const cache=new Map([[923,{exports:require('pdf-lib')}]]);
function load(id){if(cache.has(id))return cache.get(id).exports;const d=g.defs.get(id);assert(d,'Missing packaged module '+id);const m={exports:{}};cache.set(id,m);new Function('return ('+d.factory+')')()(globalThis,load,load,load,m,m.exports,d.deps);return m.exports;}
const files=new Map(['pending-requests','pr-2026-foundation','pr-2026-dossier','pr-2026-salary','pr-2026-reviewed','pr-2026-annual','pr-2026-current-loss','pr-2026-carryover','pr-2026-covid','pr-2026-covid-advice','commerce-continuity','pr-2026-property-vehicle','pr-2026-pension-cost','pr-2026-credit-evidence','pr-2026-ira-rollover','pr-2026-ira-distributions','pr-2026-ira-ordinary'].flatMap(n=>require('./'+n+'-modules.json')).map(e=>[path.resolve(e.file),e.id]));files.set(path.resolve('src/core/money.ts'),814);files.set(path.resolve('src/modules/planilla/engine.ts'),972);
function fixture(file){file=path.resolve(file);const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;const m={exports:{}};new Function('require','exports','module',js)(p=>{const f=path.resolve(path.dirname(file),p)+'.ts';return files.has(f)?load(files.get(f)):fixture(f);},m.exports,m);return m.exports;}





const f=fixture('tests/fixtures/pr-2026-ira-ordinary.ts'),i=f.ordinaryIraFixture2026();
const context=i=>({source:i.source,fingerprint:JSON.stringify(i.source)}),{evaluateClosure}=load(972),before=JSON.stringify(i);
const r=evaluateClosure(i.c,'review',context(i));assert.equal(r.calculationAvailable,true);assert.equal(r.fields.find(f=>f.id==='tax-before-credits').valueCents,48300);assert.equal(JSON.stringify(i),before);console.log('PASS packaged ordinary IRA taxable basis and unchanged finances');
i.ordinary.certifiedWithheld.cents=1;assert.equal(evaluateClosure(i.c,'review',context(i)).calculationAvailable,false);i.ordinary.certifiedWithheld.cents=0;i.source.ira.withdrawals[0].version++;assert.equal(evaluateClosure(i.c,'review',context(i)).calculationAvailable,false);i.source.ira.withdrawals[0].version--;console.log('PASS packaged withholding and stale-transfer gates');
const {doc,k}=fixture('tests/fixtures/pr-2026-married.ts');i.source.documents.push(...i.source.movements.map((m,n)=>({...doc('payment-'+n),movementId:m.id})));i.value.settlement={completeCreditsAndPaymentsReviewed:true,credits:[],payments:i.source.movements.map((m,n)=>({id:'pay-'+n,evidenceId:'payment-'+n,documentVersion:1,year:2026,kind:'withholding',amount:k(m.withholdingCents),appliedToThisYearReviewed:true}))};
const refund=evaluateClosure(i.c,'review',context(i));assert.equal(refund.finalAmountCents,-351700);assert.equal(refund.balanceType,'refund');console.log('PASS packaged complete reviewed settlement');
(async()=>{const bytes=await load(979).buildClosurePDF(i.c,refund),pdf=await require('pdf-lib').PDFDocument.load(bytes);assert(pdf.getPageCount()>0);assert(pdf.getTitle().includes('no radicado'));console.log('PASS packaged ordinary IRA and reviewed balance PDF');})().catch(e=>{console.error(e);process.exitCode=1;});
