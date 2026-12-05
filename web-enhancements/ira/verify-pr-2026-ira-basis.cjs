const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),ts=require('typescript');
const g=require('../funds-trial/host-graph.cjs')(process.argv[2]);
const cache=new Map([[923,{exports:require('pdf-lib')}]]);
function load(id){if(cache.has(id))return cache.get(id).exports;const d=g.defs.get(id);assert(d,'Missing packaged module '+id);const m={exports:{}};cache.set(id,m);new Function('return ('+d.factory+')')()(globalThis,load,load,load,m,m.exports,d.deps);return m.exports;}
const files=new Map(['pending-requests','pr-2026-foundation','pr-2026-dossier','pr-2026-salary','pr-2026-reviewed','pr-2026-annual','pr-2026-current-loss','pr-2026-carryover','pr-2026-covid','pr-2026-covid-advice','commerce-continuity','pr-2026-property-vehicle','pr-2026-pension-cost','pr-2026-credit-evidence','pr-2026-ira-rollover','pr-2026-ira-distributions','pr-2026-ira-ordinary','pr-2026-ira-basis'].flatMap(n=>require('./'+n+'-modules.json')).map(e=>[path.resolve(e.file),e.id]));files.set(path.resolve('src/core/money.ts'),814);files.set(path.resolve('src/modules/planilla/engine.ts'),972);
function fixture(file){file=path.resolve(file);const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;const m={exports:{}};new Function('require','exports','module',js)(p=>{const f=path.resolve(path.dirname(file),p)+'.ts';return files.has(f)?load(files.get(f)):fixture(f);},m.exports,m);return m.exports;}





const f=fixture('tests/fixtures/pr-2026-ira-basis.ts'),i=f.iraBasisFixture2026();
const context=i=>({source:i.source,fingerprint:JSON.stringify(i.source)}),{evaluateClosure}=load(972),before=JSON.stringify(i);
const r=evaluateClosure(i.c,'review',context(i));assert.equal(r.calculationAvailable,true);assert.equal(r.fields.find(f=>f.id==='tax-before-credits').valueCents,41860);assert.equal(r.fields.find(f=>f.id==='ira-ordinary-exempt-basis').valueCents,100000);assert.equal(JSON.stringify(i),before);console.log('PASS packaged certified exempt basis without financial mutation');
i.ordinary.distributionBasisAllocationReviewed=false;assert.equal(evaluateClosure(i.c,'review',context(i)).calculationAvailable,false);i.ordinary.distributionBasisAllocationReviewed=true;i.ordinary.certifiedTaxable.cents=400001;assert.equal(evaluateClosure(i.c,'review',context(i)).calculationAvailable,false);i.ordinary.certifiedTaxable.cents=400000;console.log('PASS packaged certified allocation and arithmetic guards');
const linked=f.iraBasisExistingFixture2026(),linkedBefore=JSON.stringify(linked.source);assert.equal(evaluateClosure(linked.c,'review',context(linked)).calculationAvailable,true);assert.equal(JSON.stringify(linked.source),linkedBefore);linked.source.statements[0].grossCents=499999;assert.equal(evaluateClosure(linked.c,'review',context(linked)).calculationAvailable,false);console.log('PASS packaged original statement reconciliation');
(async()=>{const bytes=await load(979).buildClosurePDF(i.c,r),pdf=await require('pdf-lib').PDFDocument.load(bytes);assert(pdf.getPageCount()>0);assert(pdf.getTitle().includes('no radicado'));console.log('PASS packaged certified exempt-basis review PDF');})().catch(e=>{console.error(e);process.exitCode=1;});
