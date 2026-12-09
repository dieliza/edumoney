import {expect,it} from 'vitest';
import {createHmac} from 'node:crypto';
import {deriveAccountPairingCode as native} from '../src/web/accountPairing.native';
it('derives exactly the Web access/encryption keys for native without SubtleCrypto',async()=>{const key='b'.repeat(64),id='11111111-1111-4111-8111-111111111111';const derive=(label:string)=>createHmac('sha256',Buffer.from(key,'hex')).update('edumoney-account-sync-v1:'+id+':'+label).digest('hex');expect(await native(id,key)).toBe('EDUMONEY1.'+derive('access')+'.'+derive('encryption'));expect(await native('different',key)).not.toBe(await native(id,key));});
it('rejects malformed workspace secrets before creating any pairing code',async()=>{await expect(native('account','bad')).rejects.toThrow('verificar');await expect(native('','b'.repeat(64))).rejects.toThrow('verificar');});
