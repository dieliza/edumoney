import {hmac} from '@noble/hashes/hmac.js';
import {sha256} from '@noble/hashes/sha2.js';
import {bytesToHex,hexToBytes,utf8ToBytes} from '@noble/hashes/utils.js';
/** React Native has no browser SubtleCrypto; derive precisely the existing Web keys. */
export async function deriveAccountPairingCode(accountId:string,key:string){
 if(!accountId||accountId.length>200||!/^[a-f0-9]{64}$/.test(key))throw Error('No se pudo verificar el enlace de cuenta.');
 const secret=hexToBytes(key);try{const derive=(label:string)=>bytesToHex(hmac(sha256,secret,utf8ToBytes('edumoney-account-sync-v1:'+accountId+':'+label)));return `EDUMONEY1.${derive('access')}.${derive('encryption')}`;}finally{secret.fill(0);}
}
