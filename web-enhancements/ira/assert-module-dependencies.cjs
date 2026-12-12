const assert=require('assert/strict');
function ids(value,out=[]){if(typeof value==='number')out.push(value);else if(value&&typeof value==='object')for(const v of Object.values(value))ids(v,out);return out;}
module.exports=function assertModuleDependencies(g,definitions,report){const available=new Set([...g.defs.keys(),...definitions.keys()]);for(const entry of report)for(const id of ids(entry.imports))assert(available.has(id),`Missing packaged dependency ${id} required by ${entry.file}`);return {checked:report.length,available:available.size};};
