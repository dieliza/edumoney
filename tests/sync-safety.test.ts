import {afterEach,expect,it,vi} from 'vitest';
import {canReceiveSync,canSyncForeground} from '../src/ui/syncSafety.web';
afterEach(()=>vi.unstubAllGlobals());
function setup(nodes:unknown[]=[],hidden=false,online=true){vi.stubGlobal('document',{hidden,querySelectorAll:()=>nodes});vi.stubGlobal('navigator',{onLine:online});vi.stubGlobal('getComputedStyle',()=>({visibility:'visible'}));}
it('idle visible foreground permits updates',()=>{setup();expect(canSyncForeground()).toBe(true);expect(canReceiveSync()).toBe(true);});
it('background and offline devices defer incoming data',()=>{setup([],true);expect(canReceiveSync()).toBe(false);setup([],false,false);expect(canSyncForeground()).toBe(false);});
it('a visible editable surface defers the incoming snapshot',()=>{setup([{closest:()=>null,getClientRects:()=>[{}]}]);expect(canReceiveSync()).toBe(false);});
it('hidden mounted forms do not block a visible dashboard',()=>{setup([{closest:()=>({}),getClientRects:()=>[{}]},{closest:()=>null,getClientRects:()=>[]}]);expect(canReceiveSync()).toBe(true);});
