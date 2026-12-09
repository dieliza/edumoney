import {beforeEach,expect,it,vi} from 'vitest';
import {deletionApi} from '../src/modules/privacy/deletionApi';
const state=vi.hoisted(()=>({context:{id:'FICTICIO',revision:1} as {id:string;revision:number}|undefined,authorize:vi.fn(),transport:vi.fn()}));
vi.mock('../src/native/accountSession',()=>({nativeAccountContext:()=>state.context,nativeAccountAuthorization:state.authorize}));
vi.mock('../src/modules/privacy/deletionTransport',()=>({deletionTransport:state.transport}));
beforeEach(()=>{vi.resetAllMocks();state.context={id:'FICTICIO',revision:1};state.authorize.mockResolvedValue({Authorization:'Bearer FICTICIO'});state.transport.mockResolvedValue({request:null});});
it('does not send a privacy request while signed out',async()=>{state.context=undefined;await expect(deletionApi('ELIMINAR CUENTA')).rejects.toThrow('Inicia sesión');expect(state.transport).not.toHaveBeenCalled();});
it('blocks a changed session before submitting a request',async()=>{state.authorize.mockImplementation(async()=>{state.context={id:'OTHER',revision:2};return {Authorization:'Bearer FICTICIO'};});await expect(deletionApi('ELIMINAR CUENTA')).rejects.toThrow('sesión cambió');expect(state.transport).not.toHaveBeenCalled();});
it('does not apply a late result after logout and reentry, even to the same account',async()=>{state.transport.mockImplementation(async()=>{state.context={id:'FICTICIO',revision:3};return {request:null};});await expect(deletionApi('ELIMINAR CUENTA')).rejects.toThrow('Consulta el estado');});
