const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),ts=require('typescript');
const g=require('../funds-trial/host-graph.cjs')(process.argv[2]);
const cache=new Map([[923,{exports:require('pdf-lib')}]]);
function load(id){if(cache.has(id))return cache.get(id).exports;const d=g.defs.get(id);assert(d,'Missing packaged module '+id);const m={exports:{}};cache.set(id,m);new Function('return ('+d.factory+')')()(globalThis,load,load,load,m,m.exports,d.deps);return m.exports;}
const files=new Map(['pending-requests','pr-2026-foundation','pr-2026-dossier','pr-2026-salary','pr-2026-reviewed','pr-2026-annual','pr-2026-current-loss','pr-2026-carryover','pr-2026-covid','pr-2026-covid-advice','commerce-continuity','pr-2026-property-vehicle','pr-2026-pension-cost','pr-2026-credit-evidence','pr-2026-ira-rollover','pr-2026-ira-distributions','pr-2026-ira-ordinary','pr-2026-ira-basis','pr-2026-ira-home','pr-2026-ira-home-completion','pr-2026-ira-withholding','pr-2026-ira-home-disposition','pr-2026-ira-early','pr-2026-ira-penalty-exceptions','pr-2026-ira-purpose-exceptions','pr-2026-ira-interest-credit-source','pr-2026-ira-bank-exclusion','pr-2026-capital-short','pr-2026-capital-preference','pr-2026-capital-current-net','pr-2026-capital-loss-limit','pr-2026-capital-carryovers','pr-2026-capital-joint-carry','pr-2026-ira-inherited-ordinary','pr-2026-ira-election-integration','pr-2026-ira-public-retiree','pr-2026-ira-bank-election','pr-2026-ira-conversion-integration','pr-2026-ira-indirect-conversion','pr-2026-ira-conversion-bank','pr-2026-ira-conversion-bank-zero','pr-2026-ira-bank-quarter-coordination','pr-2026-ira-conversion-pr-election','pr-2026-ira-conversion-public-retiree','pr-2026-ira-conversion-bank-election','pr-2026-ira-contribution-summary'].flatMap(n=>require('./'+n+'-modules.json')).map(e=>[path.resolve(e.file),e.id]));files.set(path.resolve('src/core/money.ts'),814);files.set(path.resolve('src/modules/planilla/engine.ts'),972);
function fixture(file){file=path.resolve(file);const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;const m={exports:{}};new Function('require','exports','module',js)(p=>{const f=path.resolve(path.dirname(file),p)+'.ts';return files.has(f)?load(files.get(f)):fixture(f);},m.exports,m);return m.exports;}





const {iraConversionBankElectionFixture2026:make}=fixture('tests/fixtures/pr-2026-ira-conversion-bank-election.ts'),{evaluateClosure}=load(972),i=make(),context=i=>({source:i.source,fingerprint:JSON.stringify(i.source)}),before=JSON.stringify(i),r=evaluateClosure(i.c,'review',context(i));assert.deepEqual(r.missing,[]);assert.equal(r.fields.find(f=>f.id==='ira-conversion-taxable').valueCents,390000);assert.equal(r.finalAmountCents,1216);assert.equal(JSON.stringify(i),before);console.log('PASS packaged bank elective conversion and immutable source');
const summary=load(67701).reviewIraContributionSummary2026;assert.equal(summary(i.source,i.value).totalCents,0);const summaryBefore=JSON.stringify(i);i.source.ira.contributions.push({id:'new',accountId:'origin',taxYear:2026,amountCents:20000,date:'2026-12-08',version:1,reversed:false});assert.equal(summary(i.source,i.value).totalCents,20000);i.source.ira.contributions.pop();assert.equal(JSON.stringify(i),summaryBefore);console.log('PASS packaged contribution summary excludes conversion and preserves new cash and source');

i.row.conversionReview.bankWithholdingReview.bankElectionReview.electionDocumentVersion=2;assert.equal(evaluateClosure(i.c,'review',context(i)).calculationAvailable,false);assert.equal(summary(i.source,i.value).totalCents,null);i.row.conversionReview.bankWithholdingReview.bankElectionReview.electionDocumentVersion=1;console.log('PASS packaged conversion requires current evidence');
(async()=>{const bytes=await load(979).buildClosurePDF(i.c,r),pdf=await require('pdf-lib').PDFDocument.load(bytes);assert(pdf.getPageCount()>0);assert(pdf.getTitle().includes('no radicado'));console.log('PASS packaged conversion review PDF');
// Exercise the actual packaged effect, replacing storage/platform boundaries.
const pending=[],states=[],updates=[];let effect,listener,unsubscribed=0,slot=0;
const put=(id,exports)=>cache.set(id,{exports});
put(13,{useState:initial=>{const index=slot++;states[index]=initial;return [initial,value=>{states[index]=value;updates.push(index);}];},useEffect:callback=>{effect=callback;}});
put(7,{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})});
put(790,{router:{push:()=>{}}});put(871,{onDataCommitted:callback=>{listener=callback;return ()=>{unsubscribed++;};}});
put(796,{Card:'Card',Body:'Body',SectionHeading:'SectionHeading',ActionButton:'ActionButton'});
put(798,{getMoneyStore:async()=>({})});put(813,{formatMoney:value=>String(value)});
put(60013,{IraStore:class{async snapshot(){return {accounts:i.source.ira.accounts,contributions:[],funds:{transfers:[]},taxInputs:[]};}}});
put(60019,{JurisdictionStore:class{async read(){return {residence:'PR',work:'PR',year:2026};}}});put(60018,{rules:async()=>undefined});
put(973,{ClosureStore:class{async get(){return {closure:i.c};}source(){return new Promise((resolve,reject)=>pending.push({resolve,reject}));}}});
const flush=async()=>{for(let turn=0;turn<20;turn++)await Promise.resolve();};
load(60011).IRATaxPanel({year:2026});const cleanup=effect();await flush();assert.equal(pending.length,1);
listener();await flush();assert.equal(pending.length,2);const newer=JSON.parse(JSON.stringify(i.source));newer.ira.contributions.push({id:'new',accountId:'origin',taxYear:2026,amountCents:20000,date:'2026-12-08',version:1,reversed:false});pending[1].resolve(newer);await flush();assert.equal(states[0],20000);pending[0].resolve(i.source);await flush();assert.equal(states[0],20000);console.log('PASS packaged IRA panel keeps the latest incoming source over a slower old read');
listener();await flush();pending[2].reject(Error('FICTICIO source unavailable'));await flush();assert.equal(states[0],null);assert.deepEqual(states[1],[]);console.log('PASS packaged IRA panel clears an unavailable estimate instead of keeping stale numbers');
listener();await flush();const beforeCleanup=updates.length;cleanup();pending[3].resolve(newer);await flush();assert.equal(unsubscribed,1);assert.equal(updates.length,beforeCleanup);console.log('PASS packaged IRA panel unsubscribes and ignores work after cleanup');
})().catch(e=>{console.error(e);process.exitCode=1;});


