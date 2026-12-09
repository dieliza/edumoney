/** Portable timeout for web and React Native; does not require AbortSignal.timeout. */
export async function fetchWithTimeout(url:string,options:RequestInit={},milliseconds=30000){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),milliseconds);try{return await fetch(url,{...options,signal:controller.signal});}finally{clearTimeout(timer);}}
/** The deadline covers response headers AND JSON consumption on native and Web. */
export async function fetchJsonWithTimeout(url:string,options:RequestInit={},milliseconds=30000):Promise<{response:Response;data:unknown}>{
 const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
 const timeout=new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('La respuesta tardó demasiado.'));},milliseconds);});
 try{return await Promise.race([(async()=>{const response=await fetch(url,{...options,signal:controller.signal});const data:unknown=await response.json();return {response,data};})(),timeout]);}finally{clearTimeout(timer);}
}
