import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/browser',testMatch:'release-validation.spec.ts',workers:1,retries:0,
 use:{baseURL:process.env.EDUMONEY_WEB_URL||'https://edumoney-web.diegoluissantospabon.chatgpt.site',trace:'off',screenshot:'off',video:'off'},
 projects:[
  {name:'chromium-desktop',use:{browserName:'chromium',viewport:{width:1440,height:900}}},
  {name:'webkit-desktop',use:{browserName:'webkit',viewport:{width:1440,height:900}}},
  {name:'chromium-android-emulation',use:{...devices['Pixel 7'],browserName:'chromium'}},
  {name:'webkit-iphone-emulation',use:{...devices['iPhone 13'],browserName:'webkit'}},
  {name:'webkit-ipad-emulation',use:{...devices['iPad Pro 11'],browserName:'webkit'}},
 ],reporter:'list',
});
