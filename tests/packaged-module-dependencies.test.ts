import {expect,it} from 'vitest';
import check from '../web-enhancements/ira/assert-module-dependencies.cjs';
it('rejects an unresolved startup dependency before a release can be published',()=>{const g={defs:new Map([[70301,{}]])};expect(()=>check(g,new Map(),[{file:'sync.ts',imports:{'./accountPairing':70302}}])).toThrow('70302');});
it('accepts a module included in the same release and validates its transitive mapped dependency',()=>{const g={defs:new Map([[1157,{}],[70301,{}]])};expect(check(g,new Map([[70302,'factory']]),[{file:'sync.ts',imports:{'./accountPairing':70302}},{file:'pairing.ts',imports:{'@noble/hashes/utils.js':1157}}]).checked).toBe(2);});
it('does not confuse static asset strings with numeric module dependencies',()=>{expect(check({defs:new Map()},new Map(),[{file:'image.ts',imports:{'./logo':{asset:'data:image/png;base64,FICTICIO'}}}]).checked).toBe(1);});
