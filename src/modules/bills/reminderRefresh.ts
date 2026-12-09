/** Single-flight refresh with commit coalescing and bounded foreground-only retry delay. */
export function createReminderRefresh(refresh:()=>Promise<{remindersPending?:boolean}>,foreground:()=>boolean){
 let dirty=false,working=false,stopped=false,failures=0,timer:ReturnType<typeof setTimeout>|undefined;
 function schedule(delay:number){if(stopped||!foreground())return;if(timer)clearTimeout(timer);timer=setTimeout(()=>{timer=undefined;void flush();},delay);}
 async function flush(){if(stopped||working||!dirty||!foreground())return;if(timer){clearTimeout(timer);timer=undefined;}working=true;dirty=false;let failed=false;
  try{failed=(await refresh()).remindersPending===true;}catch{failed=true;}
  finally{working=false;if(!stopped){const committed=dirty;if(failed){dirty=true;failures++;}else failures=0;if(dirty)schedule(committed?100:Math.min(300000,15000*2**Math.min(failures-1,5)));}}
 }
 return {request(delay=100){if(stopped)return;dirty=true;schedule(delay);},flush,stop(){stopped=true;dirty=false;if(timer)clearTimeout(timer);timer=undefined;}};
}
