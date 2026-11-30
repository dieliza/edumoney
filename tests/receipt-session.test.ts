import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {expect,it,vi} from 'vitest';
const source=readFileSync('src/web/accountService.js','utf8'),sf=ts.createSourceFile('account.js',source,99,true,ts.ScriptKind.JS),node=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='receiptReaderAuthorization')!;
function fixture(session:unknown,identity:unknown,localOnly=false){const getSession=vi.fn(async()=>({data:{session}}));const fn=new Function('client','checked','identity','localOnly','return ('+node.getText(sf).replace(/^export /,'')+');')(async()=>({auth:{getSession}}),async(p:Promise<{data:unknown}>)=>(await p).data,identity,localOnly);return{fn,getSession};}
it('uses the current SDK session after refresh, never an earlier cached bearer',async()=>{const f=fixture({access_token:'FICTICIO_CURRENT',user:{id:'a'}},{id:'a'});expect(await f.fn()).toEqual({Authorization:'Bearer FICTICIO_CURRENT'});expect(f.getSession).toHaveBeenCalledOnce();});
it.each([{session:null,identity:{id:'a'},local:false},{session:{access_token:'FICTICIO',user:{id:'b'}},identity:{id:'a'},local:false},{session:{access_token:'FICTICIO',user:{id:'a'}},identity:{id:'a'},local:true}])('rejects a missing, mismatched or local-only session',async p=>{await expect(fixture(p.session,p.identity,p.local).fn()).rejects.toThrow('Inicia sesión');});
