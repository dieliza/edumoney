import {bytesToHex} from '@noble/hashes/utils.js';
/** Web derivation remains identical; native provides a portable HMAC implementation. */
export async function deriveAccountPairingCode(accountId:string,key:string){
 if(!accountId||accountId.length>200||!/^[a-f0-9]{64}$/.test(key))throw Error('No se pudo verificar el enlace de cuenta.');
 const bytes=new Uint8Array(32);for(let i=0;i<32;i++)bytes[i]=parseInt(key.slice(i*2,i*2+2),16);
 const signing=await crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);bytes.fill(0);
 const derive=async(label:string)=>bytesToHex(new Uint8Array(await crypto.subtle.sign('HMAC',signing,new TextEncoder().encode('edumoney-account-sync-v1:'+accountId+':'+label))));
 const [access,encryption]=await Promise.all([derive('access'),derive('encryption')]);return `EDUMONEY1.${access}.${encryption}`;
}
