const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),ts=require('typescript');
const g=require('../funds-trial/host-graph.cjs')(process.argv[2]);
const cache=new Map([[923,{exports:require('pdf-lib')}]]);
function load(id){if(cache.has(id))return cache.get(id).exports;const d=g.defs.get(id);assert(d,'Missing packaged module '+id);const m={exports:{}};cache.set(id,m);new Function('return ('+d.factory+')')()(globalThis,load,load,load,m,m.exports,d.deps);return m.exports;}
const files=new Map(['pending-requests','pr-2026-foundation','pr-2026-dossier','pr-2026-salary','pr-2026-reviewed','pr-2026-annual','pr-2026-current-loss','pr-2026-carryover','pr-2026-covid','pr-2026-covid-advice','commerce-continuity','pr-2026-property-vehicle','pr-2026-pension-cost','pr-2026-credit-evidence','pr-2026-ira-rollover','pr-2026-ira-distributions','pr-2026-ira-ordinary','pr-2026-ira-basis','pr-2026-ira-home','pr-2026-ira-home-completion'].flatMap(n=>require('./'+n+'-modules.json')).map(e=>[path.resolve(e.file),e.id]));files.set(path.resolve('src/core/money.ts'),814);files.set(path.resolve('src/modules/planilla/engine.ts'),972);
function fixture(file){file=path.resolve(file);const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;const m={exports:{}};new Function('require','exports','module',js)(p=>{const f=path.resolve(path.dirname(file),p)+'.ts';return files.has(f)?load(files.get(f)):fixture(f);},m.exports,m);return m.exports;}





const f=fixture('tests/fixtures/pr-2026-ira-home-completion.ts'),i=f.homeBasisFixture2026(f.constructionFixture2026());
const context=i=>({source:i.source,fingerprint:JSON.stringify(i.source)}),{evaluateClosure}=load(972),before=JSON.stringify(i);
const r=evaluateClosure(i.c,'review',context(i));assert.equal(r.calculationAvailable,true);assert.equal(r.fields.find(f=>f.id==='ira-home-deferred').valueCents,400000);assert.equal(r.fields.find(f=>f.id==='ira-home-exempt-basis').valueCents,100000);assert.equal(JSON.stringify(i),before);console.log('PASS packaged construction and certified exempt basis');
i.home.constructionContractCostsStagesSubmittedReviewed=false;assert.equal(evaluateClosure(i.c,'review',context(i)).calculationAvailable,false);i.home.constructionContractCostsStagesSubmittedReviewed=true;console.log('PASS packaged construction contract requirement');
(async()=>{const db={getAllAsync:async sql=>sql.includes('tax_closure_events')?[]:[{year:2026,answers:JSON.stringify(i.c)}]};const h=await load(66301).readIraHomeHistory(db,2027);assert.equal(h.obligations[0].amountCents,400000);assert.equal(h.obligations[0].purpose,'construction');console.log('PASS packaged taxable-only future obligation');const bytes=await load(979).buildClosurePDF(i.c,r),pdf=await require('pdf-lib').PDFDocument.load(bytes);assert(pdf.getPageCount()>0);assert(pdf.getTitle().includes('no radicado'));console.log('PASS packaged completed home review PDF');})().catch(e=>{console.error(e);process.exitCode=1;});
