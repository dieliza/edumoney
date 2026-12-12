import {expect,it,vi} from 'vitest';
import {protectNativeDraft,nativeDraftsOpen} from '../src/ui/nativeDraftRegistry';
import {canReceiveSync} from '../src/ui/syncSafety';
const state=vi.hoisted(()=>({currentState:'active'}));
vi.mock('react-native',()=>({AppState:state}));
it('receives only while active and every concurrent editable surface is closed',()=>{expect(canReceiveSync()).toBe(true);const a=protectNativeDraft(),b=protectNativeDraft();expect(canReceiveSync()).toBe(false);a();a();expect(nativeDraftsOpen()).toBe(true);b();expect(canReceiveSync()).toBe(true);state.currentState='background';expect(canReceiveSync()).toBe(false);state.currentState='active';expect(canReceiveSync()).toBe(true);});
