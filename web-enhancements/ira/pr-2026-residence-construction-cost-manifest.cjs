/* global __dirname */
const fs=require('fs'),path=require('path'),ts=require('typescript'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../..'),registry=new Map(),entries=new Map(),externals={'react/jsx-runtime':7,react:13,'expo-router':790,'expo-asset':978};
function resolve(file,name){const base=path.posix.normalize(path.posix.join(path.posix.dirname(file),name));return ['','.ts','.tsx','.js'].map(ext=>base+ext).find(f=>fs.existsSync(path.join(root,f))&&fs.statSync(path.join(root,f)).isFile());}
for(const name of ['pending-requests','pr-2026-foundation','pr-2026-dossier','pr-2026-salary','pr-2026-reviewed','pr-2026-annual','pr-2026-current-loss','pr-2026-carryover','pr-2026-covid','pr-2026-covid-advice','commerce-continuity','pr-2026-property-vehicle','pr-2026-pension-cost','pr-2026-credit-evidence','pr-2026-ira-rollover','pr-2026-ira-distributions','pr-2026-ira-ordinary','pr-2026-ira-basis','pr-2026-ira-home','pr-2026-ira-home-completion','pr-2026-ira-withholding','pr-2026-ira-home-disposition','pr-2026-ira-early','pr-2026-ira-penalty-exceptions','pr-2026-ira-purpose-exceptions','pr-2026-ira-interest-credit-source','pr-2026-ira-bank-exclusion','pr-2026-capital-short','pr-2026-capital-preference','pr-2026-capital-current-net','pr-2026-capital-loss-limit','pr-2026-capital-carryovers','pr-2026-capital-joint-carry','pr-2026-ira-inherited-ordinary','pr-2026-ira-election-integration','pr-2026-ira-public-retiree','pr-2026-ira-bank-election','pr-2026-ira-conversion-integration','pr-2026-ira-indirect-conversion','pr-2026-ira-conversion-bank','pr-2026-ira-conversion-bank-zero','pr-2026-ira-bank-quarter-coordination','pr-2026-ira-conversion-pr-election','pr-2026-ira-conversion-public-retiree','pr-2026-ira-conversion-bank-election','pr-2026-ira-contribution-summary','pr-2026-capital-investment-land','pr-2026-capital-principal-residence','pr-2026-capital-residence-spouses','pr-2026-capital-residence-no-reinvestment','pr-2026-ira-home-capital','pr-2026-capital-residence-reinvestment','pr-2026-ira-home-acquisition-link','pr-2026-capital-residence-combined','pr-2026-ira-beneficiary-election','pr-2026-ira-inherited-calendar','pr-2026-ira-prior-home','pr-2026-ira-prior-construction','pr-2026-ira-home-funding'])for(const e of require('./'+name+'-modules.json')){
 registry.set(e.file,e.id);entries.set(e.file,e);for(const [p,id]of Object.entries(e.imports))if(p.startsWith('.')&&typeof id==='number'){const f=resolve(e.file,p);if(f)registry.set(f,id);}
}
for(const [f,id]of Object.entries({'src/modules/planilla/store.ts':973,'src/modules/planilla/services.ts':974,'src/modules/tax/store.ts':977,'src/modules/ira/store.ts':60013,'src/storage/changeEvents.ts':871,'src/modules/tax/guideStore.ts':1116,'src/modules/tax/expenseGuide.ts':996,'src/modules/money/store.ts':815}))registry.set(f,id);
for(const row of require('../../docs/stages/evidence/ira/package.json').report){const e={...row,file:row.compiled};if(!entries.has(e.file))entries.set(e.file,e);if(!registry.has(e.file))registry.set(e.file,e.id);}
const changed=["src/modules/planilla/pr-2026-residence-construction-cost.ts", "src/modules/planilla/pr-2026-capital-residence-reinvestment.ts", "src/modules/planilla/ReviewedCaseEditor2026.tsx", "src/modules/planilla/pr-2026-case-templates.ts", "src/modules/planilla/pr-2026-review-labels.ts", "src/modules/planilla/pr-2026-ira-home-funding.ts", "src/modules/planilla/pr-2026-ira-distribution-projection.ts"];
let nextId=68600;const result=new Map();
function add(file){if(result.has(file))return registry.get(file);if(!registry.has(file))registry.set(file,nextId++);const e={file,id:registry.get(file),imports:{}};result.set(file,e);
 const code=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,removeComments:true}}).outputText;
 for(const m of code.matchAll(/require\((['"])(.*?)\1\)/g)){
  const name=m[2];if(name in e.imports)continue;
  if(entries.get(file)?.imports[name]!==undefined){e.imports[name]=entries.get(file).imports[name];continue;}
  if(name in externals){e.imports[name]=externals[name];continue;}
  assert(name.startsWith('.'),'Unknown external '+file+':'+name);const dependency=resolve(file,name);assert(dependency,'Unknown source '+file+':'+name);
  const known=registry.has(dependency);e.imports[name]=known?registry.get(dependency):add(dependency);
 }
 return e.id;
}
changed.forEach(add);
// A changed factory must replace its existing module even when reached by an old manifest.
for(const file of [])if(!result.has(file))add(file);
const rows=[...result.values()];assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
fs.writeFileSync(path.join(__dirname,'pr-2026-residence-construction-cost-modules.json'),JSON.stringify(rows,null,2)+'\n');console.log(JSON.stringify(rows.map(({id,file})=>({id,file}))));
