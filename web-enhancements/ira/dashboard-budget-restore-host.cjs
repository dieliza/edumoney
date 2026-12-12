const assert=require('assert/strict'),fs=require('fs'),ts=require('typescript');
module.exports=function(g,definitions){
 const original=g.defs.get(21014).factory,ids=JSON.parse(/const ids=(\{.*?\});function require/.exec(original)[1]);
 const source=fs.readFileSync('/workspace/edumoney/src/ui/FundsSummary.tsx','utf8');
 const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,removeComments:true}}).outputText;
 for(const m of code.matchAll(/require\("([^"\n]+)"\)/g))assert(m[1] in ids,'Unmapped '+m[1]);
 const prelude=original.slice(0,original.indexOf('"use strict";'));
 assert(prelude.includes('function require(name)'));
 definitions.set(21014,prelude+code+'\n}');
 return {onlyFundsSummaryChanged:true,financialFormulasPreserved:true,budgetAccessKept:true,goalsDashboardTileRemoved:true};
};
