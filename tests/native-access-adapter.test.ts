import {beforeEach,expect,it,vi} from 'vitest';
import {readNativeAccountAccess} from '../src/modules/commerce/nativeAccess';
const state=vi.hoisted(()=>({authorization:vi.fn(async()=>({Authorization:'Bearer FICTICIO'})),fetch:vi.fn(),invalidate:vi.fn()}));
vi.mock('../src/native/accountSession',()=>({nativeAccountContext:()=>({id:'FICTICIO',revision:1}),nativeAccountAuthorization:state.authorization,lockNativeAccount:state.invalidate}));
vi.mock('../src/core/http',()=>({fetchJsonWithTimeout:state.fetch}));
beforeEach(()=>{vi.clearAllMocks();state.fetch.mockResolvedValue({response:new Response(),data:{plan:'free',purchases:[]}});});
it('uses only the protected access GET endpoint and sends no financial profile or checkout body',async()=>{expect((await readNativeAccountAccess()).plan).toBe('free');const [url,options,timeout]=state.fetch.mock.calls[0];expect(url).toBe('https://edumoney-web.diegoluissantospabon.chatgpt.site/api/commerce/access');expect(options.method).toBe('GET');expect(options.headers.Authorization).toBe('Bearer FICTICIO');expect(options.body).toBeUndefined();expect(timeout).toBe(15000);});
