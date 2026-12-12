import {expect,it,vi} from 'vitest';
import {loadNativeIdleMinutes,setNativeIdleMinutes,nativeIdleMinutes,nativeIdleExpired,touchNativeActivity} from '../src/native/idlePreferences';
const h=vi.hoisted(()=>({value:null as string|null,fail:false}));
vi.mock('@react-native-async-storage/async-storage',()=>({default:{getItem:async()=>h.value,setItem:async(_k:string,v:string)=>{if(h.fail)throw Error('disk');h.value=v;}}}));
it('defaults safely, persists the selected timer and honors explicit manual mode',async()=>{h.value='unsafe';expect(await loadNativeIdleMinutes()).toBe(15);await setNativeIdleMinutes(5);touchNativeActivity();expect(nativeIdleExpired(Date.now()+5*60000+1)).toBe(true);expect(nativeIdleExpired()).toBe(false);await setNativeIdleMinutes(0);expect(nativeIdleExpired(Date.now()+99999999)).toBe(false);});
it('failed writes do not weaken the current lock and invalid choices are rejected',async()=>{await setNativeIdleMinutes(15);h.fail=true;await expect(setNativeIdleMinutes(0)).rejects.toThrow();expect(nativeIdleMinutes()).toBe(15);h.fail=false;await expect(setNativeIdleMinutes(60)).rejects.toThrow();});
