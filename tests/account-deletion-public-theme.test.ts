import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {expect,it} from 'vitest';
const script=readFileSync('web-public/account-deletion-info.js','utf8');
it.each([['dark',false,'dark'],['light',true,'light'],['automatic',true,'dark'],['crash-boat',true,'light']])('uses only the existing theme preference (%s)',(preference,dark,expected)=>{const keys:string[]=[],document={documentElement:{dataset:{} as {theme?:string}}};vm.runInNewContext(script,{document,matchMedia:()=>({matches:dark,addEventListener(){}}),localStorage:{getItem:(key:string)=>{keys.push(key);return preference;}},addEventListener(){}});expect(document.documentElement.dataset.theme).toBe(expected);expect(keys).toEqual(['edumoney.theme.v1']);});
it('remains readable when browser preference storage is unavailable',()=>{const document={documentElement:{dataset:{} as {theme?:string}}};vm.runInNewContext(script,{document,matchMedia:()=>({matches:false}),localStorage:{getItem(){throw Error('denied');}},addEventListener(){}});expect(document.documentElement.dataset.theme).toBe('light');});
