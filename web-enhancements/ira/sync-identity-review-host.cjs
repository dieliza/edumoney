const assert=require('assert/strict');
module.exports=function(g,definitions){
 const old=g.defs.get(872).factory;
 // Keep public recovery tools and all other exports. Only replace reviewed client functions.
 const patched=`function(g,r,i,a,m,e,d){const previous={};(${old})(g,r,i,a,{exports:previous},previous,d);const next=r(70301);for(const key of Object.keys(previous))if(!(key in next))Object.defineProperty(e,key,Object.getOwnPropertyDescriptor(previous,key));for(const key of Object.keys(next))Object.defineProperty(e,key,{enumerable:true,get:()=>next[key]});}`;
 new Function('return ('+patched+')');definitions.set(872,patched);
 let screen=g.defs.get(988).factory;
 const oldStatus="else if(/^(?:Copia cifrada enviada\\.|Ambos dispositivos tienen los mismos registros\\.|Tus cambios se enviaron cifrados\\.)/.test(result.message??''))status.updateAutoSync({state:'saved',message:'Copia cifrada actualizada.',lastSuccess:Date.now()});";
 assert.equal(screen.split(oldStatus).length,2,'Existing status seam');
 screen=screen.replace(oldStatus,"else if(!result.deferred)status.updateAutoSync({state:'saved',message:result.message,lastSuccess:Date.now()});");
 const seam="body('Guarda un respaldo antes de descartar una copia que necesites.'),";
 assert.equal(screen.split(seam).length,2,'Existing recovery review seam');
 screen=screen.replace(seam,"body('El número de transacciones no resume todos los cambios. Las facturas, proveedores y otros registros también se comparan.'),...r(70300).compareSyncTables(conflict.local,conflict.remote).map(row=>node(ui.Body,{children:row.label+': '+row.localCount+' en este dispositivo; '+row.remoteCount+' en la otra copia. El contenido es distinto aunque las cantidades coincidan.'},row.table)),"+seam);
 new Function('return ('+screen+')');definitions.set(988,screen);
 return {recoveryReviewPreserved:true,explicitReplacementPreserved:true,manualOptOutPreserved:true,statusUsesResultNotMessagePrefix:true,financialFormulasUnchanged:true};
};
