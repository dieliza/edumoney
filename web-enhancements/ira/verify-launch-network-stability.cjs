const assert=require('node:assert/strict'),ts=require('typescript');
const graph=require('../funds-trial/host-graph.cjs')(process.argv[2]),factory=graph.defs.get(32010).factory,ast=ts.createSourceFile('account.js','('+factory+')',99,true,ts.ScriptKind.JS);
function find(name){const rows=[];function walk(n){if(ts.isFunctionDeclaration(n)&&n.name?.text===name)rows.push(n);ts.forEachChild(n,walk);}walk(ast);assert.equal(rows.length,1);return rows[0].getText(ast);}
const request=new Function('return ('+find('accountResponse')+')')();
for(const name of ['workspaceKey','adminAction','commerceRequest'])assert(find(name).includes('accountResponse('));
(async()=>{
 const originalFetch=globalThis.fetch;let calls=0,signal;
 try{globalThis.fetch=async(_url,init)=>{calls++;signal=init.signal;return new Promise(()=>{});};await assert.rejects(request('/api/email-workspace',{method:'POST'},r=>r.text(),5),/registros se conservan/);assert.equal(signal.aborted,true);assert.equal(calls,1);console.log('PASS packaged account timeout aborts without retry');
 globalThis.fetch=async()=>new Response('a'.repeat(64));const key=await request('/api/email-workspace',{},r=>r.text(),100);assert.equal(key,'a'.repeat(64));console.log('PASS packaged account retry can receive a verified-format key');
 }finally{globalThis.fetch=originalFetch;}
})().catch(e=>{console.error(e);process.exitCode=1;});
