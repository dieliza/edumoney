const assert=require('node:assert/strict');
/** Keep the complete current lazy graph; retire only obsolete Expo JavaScript from precache.
 * Old URLs remain on the server and the previous shell cache remains available to old tabs. */
module.exports=function optimizeShell(source,currentScripts){
 const match=/const ASSETS=(\[[^;]+\]);/.exec(source);assert(match,'Existing shell manifest');
 const assets=JSON.parse(match[1]),removed=assets.filter(u=>u.startsWith('/_expo/')&&u.endsWith('.js')&&!currentScripts.has(u)),next=assets.filter(u=>!removed.includes(u));
 for(const u of currentScripts)assert(next.includes(u),'Current lazy module missing from offline shell: '+u);
 assert(!source.includes('edumoneyNavigate'),'Navigation optimization must not be duplicated');
 const navigation="e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('/index.html'))));return;";
 const staticFetch="if(ASSETS.includes(u.pathname)){e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));}";
 assert.equal(source.split(navigation).length,2,'Existing navigation handler');assert.equal(source.split(staticFetch).length,2,'Existing static handler');
 const helper=`async function edumoneyNavigate(request){const controller=new AbortController();let timer;try{return await Promise.race([fetch(request,{signal:controller.signal}).then(async response=>{if(response.status>=500)throw Error('server');await response.clone().text();return response;}),new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error('network_timeout'));controller.abort();},10000);})]);}catch(error){const cached=await caches.open(CACHE).then(cache=>cache.match('/index.html'));if(cached)return cached;throw error;}finally{clearTimeout(timer);}}`;
 const code=source.replace(match[0],'const ASSETS='+JSON.stringify(next)+';'+helper).replace(navigation,'e.respondWith(edumoneyNavigate(e.request));return;').replace(staticFetch,staticFetch.slice(0,-1)+"return;}if(u.pathname.startsWith('/_expo/')&&u.pathname.endsWith('.js'))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));" );
 return {code,removed,assets:next};
};
