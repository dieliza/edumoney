import {expect,it,vi} from 'vitest';
import {activateResearch} from '../src/modules/jurisdiction/service.native';
const h=vi.hoisted(()=>({context:{id:'fixture',revision:1} as {id:string;revision:number}|undefined,read:vi.fn(async()=>({response:{ok:true},data:{status:'pending'}}))}));
vi.mock('../src/native/accountSession',()=>({nativeAccountContext:()=>h.context,nativeAccountAuthorization:async()=>({Authorization:'Bearer fictitious'})}));
vi.mock('../src/core/http',()=>({fetchJsonWithTimeout:h.read,fetchWithTimeout:vi.fn()}));
it('uses the same authenticated demand-only endpoint and sends no financial profile',async()=>{expect(await activateResearch('PR',2026)).toEqual({status:'pending'});expect(h.read.mock.calls[0]).toEqual(expect.arrayContaining([expect.stringContaining('/api/tax-rules/research'),expect.objectContaining({method:'POST',headers:expect.objectContaining({Authorization:'Bearer fictitious'}),body:JSON.stringify({jurisdiction:'PR',year:2026})})]));});
it('local-only access never bypasses authentication or starts research automatically',async()=>{h.read.mockClear();h.context=undefined;await expect(activateResearch('US-IL',2026)).rejects.toThrow('correo y contraseña');expect(h.read).not.toHaveBeenCalled();});
