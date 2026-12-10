const assert=require('assert/strict'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
 const site=process.argv[2],origin='https://edumoney-web.diegoluissantospabon.chatgpt.site',userId='11111111-1111-4111-8111-111111111111',requestId='22222222-2222-4222-8222-222222222222',owner='33333333-3333-4333-8333-333333333333';
 const worker=await import(pathToFileURL(site+'/worker/index.js').href),rows=new Map(),env={EDUMONEY_AUTH_ENABLED:'true',EDUMONEY_AUTH_TENANT:'kvjrxcvxwoezajarvtgb',EDUMONEY_AUTH_PUBLISHABLE_KEY:'sb_publishable_FICTICIO123456',BUCKET:{get:async k=>rows.has(k)?{text:async()=>rows.get(k),json:async()=>JSON.parse(rows.get(k))}:null,put:async(k,v)=>{rows.set(k,v);return {httpEtag:'"1"'};},delete:async k=>{rows.delete(k);}}};
 const request=auth=>new Request(origin+'/api/account-deletion/storage',{method:'POST',headers:{Origin:origin,...(auth?{Authorization:'Bearer FICTICIO_123456789012345'}:{})},body:JSON.stringify({userId,requestId,confirmation:'BORRAR COPIA VINCULADA '+requestId})});
 const original=global.fetch;let calls=0;try{
  global.fetch=async url=>{calls++;assert.equal(String(url),'https://kvjrxcvxwoezajarvtgb.supabase.co/auth/v1/user');return Response.json({id:owner,email_confirmed_at:'2026-12-10',app_metadata:{edumoney_admin:true}});};
  assert.equal((await worker.default.fetch(request(false),env)).status,401);assert.equal(calls,0);assert.equal(rows.size,0);
  const r=await worker.default.fetch(request(true),env);assert.equal(r.status,200);assert.deepEqual(await r.json(),{scope:'account-linked-server-storage',erased:true,unlinkedAndLocalCopiesIncluded:false});assert.equal(rows.size,1);assert([...rows.keys()][0].startsWith('erased-accounts/v1/'));
  console.log('PASS packaged endpoint rejects unauthenticated access and executes only owner-scoped fictitious erasure (2 scenarios)');
 }finally{global.fetch=original;}
 const g=require('../funds-trial/host-graph.cjs')(site),html=g.read('/account-deletion');assert(!html.includes('{{'));const script=/src="(\/account-deletion-info\.[^"]+\.js)"/.exec(html);assert(script&&g.routes[script[1]],'Public theme script remains linked');assert(g.defs.get(70401).factory.includes('server_erased'));assert(g.defs.get(70404).factory.includes("action: 'erase'")||g.defs.get(70404).factory.includes('action: "erase"'));assert(g.worker.startsWith('const EDU_ASSET_DELTAS='));console.log('PASS public theme and current owner/client lifecycle integration (1 scenario)');
})().catch(e=>{console.error(e);process.exitCode=1;});
