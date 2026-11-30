import {expect,test} from '@playwright/test';
// Current hosted Web flow. Never use the retired enter-demo shortcut or bypass Auth.
test('current login loads without JavaScript errors or horizontal overflow',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.name));
 await page.goto('/');await expect(page.getByRole('heading',{name:'Entrar a EduMoney',exact:true})).toBeVisible();
 await expect(page.getByLabel('Correo electrónico',{exact:true})).toBeVisible();
 await expect(page.locator('input[name="password"]')).toHaveAttribute('type','password');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});
test('recovery and registration forms preserve the current login flow without sending email',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Olvidé mi contraseña',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Recuperar acceso',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Volver a entrar',exact:true}).click();
 await page.getByRole('button',{name:'Crear cuenta',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Crear cuenta EduMoney',exact:true})).toBeVisible();
 await expect(page.locator('input[name="repeat"]')).toBeVisible();
 await page.getByRole('button',{name:'Volver a entrar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Entrar a EduMoney',exact:true})).toBeVisible();
});
test('verified empty test account can open the dashboard and all six primary sections',async({page})=>{
 test.skip(process.env.EDUMONEY_TEST_ACCOUNT_CONFIRMED_EMPTY!=='yes'||!process.env.EDUMONEY_TEST_EMAIL||!process.env.EDUMONEY_TEST_PASSWORD,'Needs an explicitly designated empty test account; never use real financial records.');
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.name));
 await page.goto('/');await page.getByLabel('Correo electrónico',{exact:true}).fill(process.env.EDUMONEY_TEST_EMAIL!);
 await page.locator('input[name="password"]').fill(process.env.EDUMONEY_TEST_PASSWORD!);
 await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page.getByText('Balance disponible',{exact:true}).filter({visible:true}).first()).toBeVisible({timeout:60000});
 for(const [name,route] of [['Mis metas','goals'],['Aprende','learn'],['Mi progreso','progress'],['Negocio','business'],['Mis deudas','my-debts'],['Mi dinero','money']]){
  await page.getByText(name,{exact:true}).filter({visible:true}).last().click();
  await expect(page).toHaveURL(new RegExp('/'+route+'(?:[?#]|$)'));
  await expect(page.getByText(name,{exact:true}).filter({visible:true}).first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 expect(errors).toEqual([]);
});
