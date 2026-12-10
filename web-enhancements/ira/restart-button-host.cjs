const assert=require('assert/strict'),ts=require('typescript');
module.exports=function(g,definitions){
 const old=g.defs.get(982).factory,ast=ts.createSourceFile('settings.js','('+old+')',99,true),fn=ast.statements[0].expression.expression,req=fn.parameters[1].name.getText(ast),edits=[];let count=0;
 const str=n=>n&&(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))?n.text:undefined;
 const prop=(obj,name)=>obj.properties.find(p=>p.name?.getText(ast)===name||str(p.name)===name);
 function walk(n){
  if(ts.isCallExpression(n)&&n.arguments[1]&&ts.isObjectLiteralExpression(n.arguments[1])){
   const props=n.arguments[1],label=prop(props,'label'),items=prop(props,'items');
   if(str(label?.initializer)==='Opciones de datos'&&items&&ts.isArrayLiteralExpression(items.initializer)){
    const list=items.initializer.elements,remaining=list.filter(item=>!ts.isObjectLiteralExpression(item)||str(prop(item,'title')?.initializer)!=='Reiniciar app');
    assert.equal(list.length-remaining.length,1,'Exactly one old restart action');
    const rail=n.getText(ast),start=items.initializer.getStart(ast)-n.getStart(ast),end=items.initializer.end-n.getStart(ast),next=rail.slice(0,start)+'['+remaining.map(item=>item.getText(ast)).join(',')+']'+rail.slice(end);
    // Reuse the compiled Settings JSX runtime and retain every unrelated rail action.
    const jsx=n.expression.getText(ast);
    edits.push({start:n.getStart(ast),end:n.end,text:`${jsx}(${req}(7).Fragment,{children:[${next},${jsx}(${req}(70500).RestartAppControl,{})]})`});count++;
   }
  }
  if(ts.isStringLiteral(n)&&n.text.startsWith('Reiniciar vuelve al inicio y conserva los registros. '))edits.push({start:n.getStart(ast),end:n.end,text:JSON.stringify(n.text.slice('Reiniciar vuelve al inicio y conserva los registros. '.length))});
  ts.forEachChild(n,walk);
 }
 walk(ast);assert.equal(count,1,'Settings data rail found once');let text='('+old+')';for(const e of edits.sort((a,b)=>b.start-a.start))text=text.slice(0,e.start)+e.text+text.slice(e.end);text=text.slice(1,-1);new Function('return ('+text+')');definitions.set(982,text);
 return {singleVisibleRestartControl:true,otherDataActionsPreserved:true,financialFormulasUnchanged:true,noStorageCleared:true};
};
