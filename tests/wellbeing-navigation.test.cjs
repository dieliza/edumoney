// Run with node --test tests/wellbeing-navigation.test.cjs from the application source.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const original=require.extensions['.ts'];
require.extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,file);
const {evaluateWellbeing}=require('../src/modules/wellbeing/model.ts');
if(original)require.extensions['.ts']=original;else delete require.extensions['.ts'];
const today='2026-12-13';
const input={today,scope:'personal',state:'ready',liquidCents:50000,balanceRecorded:true,obligations:[],unknownCommitments:true,nextIncome:'2026-12-28',incomeVariable:false,dailyBudget:null,history:[],budgetExcess:[],pendingDebts:[{id:'other',dueDate:null},{id:'target',dueDate:'2026-12-18'}],hasDebtHistory:true,budgetState:'confirmed',incompleteFunds:[],goals:[],push:'unsupported',choices:{}};
test('an incomplete debt targets only that payment in Mis deudas',()=>{
 const {primary}=evaluateWellbeing(input);
 assert.equal(primary.short,'Programa tus pagos');assert.equal(primary.action,'Programar pago');
 assert.deepEqual(primary.destination,{pathname:'/(tabs)/my-debts',params:{tab:'calendar',scheduleDebtId:'target'}});
 assert(!primary.used.join('').includes('target'));
});
test('once scheduled the action opens the calendar without re-opening the form',()=>{
 const d={pathname:'/(tabs)/my-debts',params:{tab:'calendar'}};
 const {primary,more}=evaluateWellbeing({...input,pendingDebts:[],unknownCommitments:false,obligations:[{id:'target',quotaKey:'key',pendingCents:2500,dueDate:'2026-12-20',destination:d}]});
 assert.equal(primary.action,'Abrir calendario');assert.deepEqual(primary.destination,d);
 assert(!more.some(f=>f.action==='Programar pago'));
});
test('budget alert keeps priority and its own action',()=>{
 const {primary,more}=evaluateWellbeing({...input,budgetExcess:[{id:'f',period:today,category:'Comida',limit:100,spent:150}]});
 assert.equal(primary.action,'Abrir presupuesto');assert.equal(primary.destination.pathname,'/funds');
 assert(more.some(f=>f.destination.params?.scheduleDebtId==='target'));
});
test('a saved learning goal never replaces a wellbeing action',()=>{
 const result=evaluateWellbeing({...input,choices:{'credit.goal':{value:'late'}}});
 assert.deepEqual(result,evaluateWellbeing(input));
});
test('no debts keeps the option to add one separate from credit education',()=>{
 const {primary}=evaluateWellbeing({...input,pendingDebts:[],hasDebtHistory:false});
 assert.equal(primary.destination.params.create,'1');assert.equal(primary.destination.pathname,'/debts');
});
