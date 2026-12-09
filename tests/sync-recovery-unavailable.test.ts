import {afterEach,expect,it,vi} from 'vitest';
import {reviewRecovery} from '../src/web/sync';
const state=vi.hoisted(()=>({settings:{code:'EDUMONEY1.'+'a'.repeat(64)+'.'+'b'.repeat(64)},write:vi.fn(),getStore:vi.fn()}));
vi.mock('../src/web/syncSettings',()=>({getWebSettings:async()=>state.settings,setWebSettings:state.write,updateWebSettings:state.write}));
vi.mock('../src/modules/money/localStore',()=>({getMoneyStore:state.getStore}));
afterEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks();});
it.each([[404,'Sincroniza primero'],[410,'fue eliminado']])('explains an unavailable recovery copy (%i) without relinking or opening financial data',async(status,expected)=>{vi.stubGlobal('fetch',async()=>new Response(null,{status:status as number}));await expect(reviewRecovery(state.settings.code)).rejects.toThrow(expected as string);expect(state.write).not.toHaveBeenCalled();expect(state.getStore).not.toHaveBeenCalled();});
it('rejects a malformed code before contacting the server',async()=>{const request=vi.fn();vi.stubGlobal('fetch',request);await expect(reviewRecovery('incomplete')).rejects.toThrow('Código de enlace');expect(request).not.toHaveBeenCalled();expect(state.write).not.toHaveBeenCalled();});
