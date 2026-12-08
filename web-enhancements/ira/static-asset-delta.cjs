/** Build-only lossless patches for immutable JS revisions. Public assets and their bytes remain intact. */
const assert=require('assert/strict');
function make(base,next){const index=new Map();for(let i=0;i+32<=base.length;i+=16){const key=base.slice(i,i+32);if(!index.has(key))index.set(key,[]);const a=index.get(key);if(a.length<8)a.push(i);}const ops=[];let at=0,literal='';const flush=()=>{if(literal){ops.push(literal);literal='';}};while(at<next.length){const candidates=index.get(next.slice(at,at+32))??[];let best=0,start=0;for(const pos of candidates){let n=32;while(at+n<next.length&&pos+n<base.length&&next.charCodeAt(at+n)===base.charCodeAt(pos+n))n++;if(n>best){best=n;start=pos;}}if(best>=64){flush();ops.push([start,best]);at+=best;}else literal+=next[at++];}flush();assert.equal(apply(base,ops),next);return ops;}
function apply(base,ops){return ops.map(op=>typeof op==='string'?op:base.slice(op[0],op[0]+op[1])).join('');}
async function staticAssetBody(hash,content,deltas,seen=[]){if(seen.length>32||seen.includes(hash))throw Error('Invalid static delta chain');const inflate=value=>new Blob([Uint8Array.from(atob(value),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));const d=deltas[hash];if(!d)return inflate(content[hash]);const [base,patch]=await Promise.all([new Response(await staticAssetBody(d[0],content,deltas,[...seen,hash])).text(),new Response(inflate(d[1])).json()]);return patch.map(op=>typeof op==='string'?op:base.slice(op[0],op[0]+op[1])).join('');}
module.exports={make,apply,staticAssetBody};

/** Materialize long immutable revision chains before publication. Do not raise
 * the runtime recursion guard: old and current asset bytes must remain identical.
 */
module.exports.boundDepth=function boundDepth(content,deltas,limit=8){
 const z=require('zlib'),crypto=require('crypto'),memo=new Map(),flattened=[];
 const body=(hash,seen=new Set())=>{if(memo.has(hash))return memo.get(hash);assert(!seen.has(hash),'Static delta cycle');seen.add(hash);const d=deltas[hash],value=d?apply(body(d[0],seen),JSON.parse(z.gunzipSync(Buffer.from(d[1],'base64')).toString())):z.gunzipSync(Buffer.from(content[hash],'base64')).toString();seen.delete(hash);memo.set(hash,value);return value;};
 const depth=(hash,seen=new Set())=>{assert(!seen.has(hash),'Static delta cycle');if(!deltas[hash])return 0;seen.add(hash);const n=1+depth(deltas[hash][0],seen);seen.delete(hash);return n;};
 for(const hash of Object.keys(deltas))if(depth(hash)>limit){const value=body(hash);const expected=crypto.createHash('sha256').update(value).digest('hex');content[hash]=z.gzipSync(Buffer.from(value),{level:9}).toString('base64');assert.equal(crypto.createHash('sha256').update(z.gunzipSync(Buffer.from(content[hash],'base64'))).digest('hex'),expected,'Static asset bytes changed');delete deltas[hash];flattened.push({key:hash,sha256:expected});}
 assert(Object.keys(deltas).every(h=>depth(h)<=limit),'Static delta depth exceeds publication limit');return {limit,flattened,maxDepth:Math.max(0,...Object.keys(deltas).map(h=>depth(h)))};
};
