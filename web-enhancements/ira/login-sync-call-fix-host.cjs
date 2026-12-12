const assert=require('assert/strict');
module.exports=function(g,definitions){
 const old=g.defs.get(32010).factory;
 const anchor='const {configureAccountSync,synchronize}=r(872);';
 assert.equal(old.split(anchor).length,2,'Unique account sync binding');
 const next=old.replace(anchor,'const configureAccountSync=(...args)=>r(872).configureAccountSync(...args),synchronize=(...args)=>r(872).synchronize(...args);');
 new Function('return ('+next+')');definitions.set(32010,next);
 return {deferredSyncLookup:true,financialFactoriesPreserved:true,noAccountDataChanges:true};
};
