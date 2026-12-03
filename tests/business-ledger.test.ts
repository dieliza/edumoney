import {schemaV1} from '../src/storage/schema';
import {schemaV2} from '../src/storage/schemaV2';
import {schemaV3} from '../src/storage/schemaV3';
import {schemaV4} from '../src/storage/schemaV4';
import {schemaV5} from '../src/storage/schemaV5';
import {schemaV6} from '../src/storage/schemaV6';
import {schemaV7} from '../src/storage/schemaV7';
import {schemaV8} from '../src/storage/schemaV8';
import {schemaV9} from '../src/storage/schemaV9';
import {schemaV10} from '../src/storage/schemaV10';
import {structuredReceipt} from './fixtures/structuredReading';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { mkdtempSync,readFileSync,rmSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe,it,expect } from 'vitest';
import { migrate } from '../src/storage/migrate';
import { MoneyStore,type SqlDb } from '../src/modules/money/store';
import { BusinessStore } from '../src/modules/business/store';
import { BusinessLedgerStore } from '../src/modules/business/ledgerStore';
import { businessExport,businessTotals,commercialAmount,distribute,entryRows,netDeposit } from '../src/modules/business/ledgerDomain';
import type { EntryInput } from '../src/modules/business/ledgerTypes';
import { DocumentStore } from '../src/modules/documents/store';
import { BackupStore,BACKUP_TABLES_V10 } from '../src/modules/backup/store';
import { cents } from '../src/core/money';
const today=()=> '2026-11-09';
function adapter(db:DatabaseSync):SqlDb{return {execAsync:async s=>{db.exec(s);},runAsync:async(s,...p)=>({changes:Number(db.prepare(s).run(...p).changes)}),getAllAsync:async<T>(s:string,...p:(string|number|null)[])=>db.prepare(s).all(...p) as T[],getFirstAsync:async<T>(s:string,...p:(string|number|null)[])=>db.prepare(s).get(...p) as T??null};}
async function holder(ledger:MoneyStore,id='h'){await new BusinessStore(ledger).save({holder:{id,legalName:`Titular ficticio ${id}`,legalForm:'individual',municipality:'',merchantNumber:'',llcJurisdiction:null,llcMembers:null,prClassification:'pending',federalClassification:'pending'},dbas:[],projects:[{id:`${id}-p1`,holderId:id,dbaId:null,name:'Proyecto ficticio uno'},{id:`${id}-p2`,holderId:id,dbaId:null,name:'Proyecto ficticio dos'}]},0);}
async function setup(){const db=new DatabaseSync(':memory:');await migrate(adapter(db));const ledger=new MoneyStore(adapter(db));await holder(ledger);return {db,ledger,store:new BusinessLedgerStore(ledger,today)};}
async function legacySetup(){const db=new DatabaseSync(':memory:');db.exec(schemaV1+schemaV2+schemaV3+schemaV4+schemaV5+schemaV6+schemaV7+schemaV8+schemaV9+schemaV10+'PRAGMA user_version=10;');const ledger=new MoneyStore(adapter(db));await holder(ledger);return {db,ledger};}
const entry=(patch:Partial<EntryInput>={}):EntryInput=>({id:'gasto-ficticio',holderId:'h',kind:'expense',date:today(),description:'Gasto compartido ficticio',amountCents:10000,paymentMethod:'bank',existingMovementId:null,expectedMovementVersion:null,useKind:'business',businessBps:null,justification:'Trabajo del negocio ficticio',cpaStatus:'pending',grossCents:null,commissionCents:null,refundCents:null,ivuCents:null,allocations:[{projectId:'h-p1',amountCents:6000},{projectId:'h-p2',amountCents:4000}],confirmSimilar:false,...patch});
describe('Negocio 2: movimientos, repartos, documentos y CPA',()=>{
 it('gasto compartido crea un solo movimiento y ambos proyectos suman exactamente el total',async()=>{const {db,ledger,store}=await setup();try{await store.save(entry());const s=await store.snapshot();expect((await ledger.snapshot()).movements).toHaveLength(1);expect(businessTotals(s.entries).expenseCents).toBe(10000);expect(businessTotals(s.entries,'h-p1').expenseCents).toBe(6000);expect(businessTotals(s.entries,'h-p2').expenseCents).toBe(4000);const r=businessExport(s,'h',null,[]);expect(r.rows.reduce((n,r)=>n+r.amountCents,0)).toBe(r.totals.expenseCents);expect(r.csv.split('\r\n')).toHaveLength(3);}finally{db.close();}});
 it('recibo mixto conserva importe completo, justificación y parte comercial sin exigir CPA',async()=>{const {db,ledger,store}=await setup();try{await store.save(entry({amountCents:5500,allocations:[{projectId:'h-p1',amountCents:3300},{projectId:'h-p2',amountCents:2200}],useKind:'mixed',businessBps:3750,justification:'37.5% de uso comercial ficticio'}));const docs=new DocumentStore(ledger,async s=>createHash('sha256').update(s).digest('hex'),today);const movement=(await ledger.snapshot()).movements[0];await docs.save({context:'business',reading:structuredReceipt(),id:'recibo-ficticio',kind:'attachment',source:'library',description:'Recibo mixto ficticio',date:today(),amountCents:5500,notes:'Parte comercial 37.5%; pendiente del CPA',rawText:null,image:{mime:'image/jpeg',base64:readFileSync('assets/tests/receipt.jpg').toString('base64')},keepImage:true,movementId:movement.id,billId:null,expectedMovementVersion:1,expectedBillVersion:null,categoryId:null,paymentMethod:null,supersedesId:null,expectedDocumentVersion:null,confirmSimilar:false,reviewed:true});const s=await store.snapshot();const r=businessExport(s,'h',null,['recibo-ficticio']);expect((await ledger.snapshot()).movements).toHaveLength(1);expect(r.totals).toMatchObject({expenseCents:5500,commercialExpenseCents:2063});expect(r.rows.reduce((n,r)=>n+(r.commercialCents??0),0)).toBe(2063);expect(r.rows.reduce((n,r)=>n+(r.personalCents??0),0)).toBe(3437);expect(r.documents[0].reading?.details?.taxes[0].amount_cents).toBe(1000);expect(r.csv).toContain('State Tax');expect(businessExport(s,'h',null,[]).csv).not.toContain('State Tax');expect(r.documents[0]).toMatchObject({movementId:movement.id,amountCents:5500,encryptedPath:'sqlcipher:recibo-ficticio'});expect((await docs.content('recibo-ficticio'))?.base64).toBe(readFileSync('assets/tests/receipt.jpg').toString('base64'));expect(r.pending.some(p=>p.includes('CPA'))).toBe(true);}finally{db.close();}});
 it('depósito neto distingue ventas, comisiones, devoluciones e IVU y cuadra por proyecto/exportación',async()=>{const {db,store,ledger}=await setup();try{const p=entry({id:'cobro-ficticio',kind:'income',description:'Depósito ficticio',amountCents:96500,grossCents:100000,commissionCents:10000,refundCents:5000,ivuCents:11500,allocations:[{projectId:'h-p1',amountCents:60000},{projectId:'h-p2',amountCents:36500}]});expect(netDeposit(p)).toBe(96500);await store.save(p);const s=await store.snapshot(),r=businessExport(s,'h',null,[]);expect(r.totals).toMatchObject({receivedCents:96500,grossCents:100000,commissionCents:10000,refundCents:5000,ivuCents:11500});for(const k of ['receivedCents','grossCents','commissionCents','refundCents','ivuCents'] as const)expect(businessTotals(s.entries,'h-p1')[k]!+businessTotals(s.entries,'h-p2')[k]!).toBe(r.totals[k]);for(const row of r.rows)expect(row.grossCents!-row.commissionCents!-row.refundCents!+row.ivuCents!).toBe(row.amountCents);expect((await ledger.snapshot()).movements).toHaveLength(1);expect(r.rows.reduce((n,r)=>n+r.amountCents,0)).toBe(96500);}finally{db.close();}});
 it('reparte centavos de forma estable y conserva el total comercial de un gasto mixto',()=>{const p=entry({amountCents:101,useKind:'mixed',businessBps:5000});expect(commercialAmount(p)).toBe(51);const a=[{projectId:'b',amountCents:50},{projectId:'a',amountCents:51}];expect(distribute(51,a).reduce((n,v)=>n+v,0)).toBe(51);expect(distribute(1,[{projectId:'b',amountCents:1},{projectId:'a',amountCents:1}])).toEqual([0,1]);expect(distribute(1,[{projectId:'a',amountCents:1},{projectId:'b',amountCents:1}])).toEqual([1,0]);});
 it('uso pendiente queda desconocido y personal no se considera gasto comercial',async()=>{const {db,store}=await setup();try{await store.save(entry({useKind:'pending'}));await store.save(entry({id:'personal-ficticio',description:'Otro gasto personal ficticio',useKind:'personal',confirmSimilar:true}));const s=await store.snapshot();expect(businessTotals(s.entries)).toMatchObject({expenseCents:20000,commercialExpenseCents:0,pendingExpenseCents:10000});expect(entryRows(s.entries.find(e=>e.useKind==='pending')!).every(r=>r.commercialCents===null)).toBe(true);}finally{db.close();}});
 it('guarda un depósito conocido sin inventar sus componentes desconocidos',async()=>{const {db,store}=await setup();try{await store.save(entry({kind:'income',description:'Neto conocido ficticio'}));const s=await store.snapshot(),r=businessExport(s,'h',null,[]);expect(r.totals).toMatchObject({receivedCents:10000,grossCents:null,commissionCents:null,refundCents:null,ivuCents:null,pendingIncomeCount:1});expect(r.rows.every(r=>r.grossCents===null)).toBe(true);expect(r.pending.some(p=>p.includes('desglose'))).toBe(true);}finally{db.close();}});
 it('rechaza porcentajes sin justificar, repartos incompletos y componentes de ingreso desconocidos',async()=>{const {db,store}=await setup();try{await expect(store.save(entry({useKind:'mixed',businessBps:5000,justification:''}))).rejects.toThrow('justificación');await expect(store.save(entry({allocations:[{projectId:'h-p1',amountCents:9999}]}))).rejects.toThrow('importe completo');await expect(store.save(entry({kind:'income',grossCents:-1}))).rejects.toThrow('negativos');expect((await store.snapshot()).entries).toHaveLength(0);}finally{db.close();}});
 it('rechaza total de depósito incoherente, importes fuera de rango y proyectos de otro titular',async()=>{const {db,ledger,store}=await setup();try{await holder(ledger,'otro');await expect(store.save(entry({allocations:[{projectId:'otro-p1',amountCents:10000}]}))).rejects.toThrow('pertenecer');await expect(store.save(entry({kind:'income',grossCents:10000,commissionCents:1000,refundCents:0,ivuCents:0}))).rejects.toThrow('neto');await expect(store.save(entry({amountCents:Number.MAX_SAFE_INTEGER+1}))).rejects.toThrow('rango');}finally{db.close();}});
 it('vincula un movimiento existente sin crear otro e impide vincularlo dos veces',async()=>{const {db,store,ledger}=await setup();try{await store.save(entry());const e=(await store.snapshot()).entries[0];await expect(store.save(entry({id:'duplicado',existingMovementId:e.movementId,expectedMovementVersion:1}))).rejects.toThrow('ya tiene');await expect(store.save(entry())).rejects.toThrow('cambió');expect((await ledger.snapshot()).movements).toHaveLength(1);}finally{db.close();}});
 it('clasifica un gasto previo de Mi dinero sin duplicar el pago',async()=>{const {db,store,ledger}=await setup();try{await ledger.create({id:'previo-ficticio',idempotencyKey:'previo-ficticio',kind:'expense',amountCents:cents(10000),currency:'USD',date:today(),description:'Gasto compartido ficticio',categoryId:null,paymentMethod:'bank',taxReview:false,useKind:'unknown',grossCents:null,withholdingCents:null,createdAt:'ficticio',updatedAt:'ficticio',deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,version:1});await store.save(entry({existingMovementId:'previo-ficticio',expectedMovementVersion:1}));expect((await ledger.snapshot()).movements).toHaveLength(1);expect((await store.snapshot()).entries[0].movementId).toBe('previo-ficticio');}finally{db.close();}});
 it('conciliar una corrección externa actualiza el reparto sin volver a crear el gasto',async()=>{const {db,store,ledger}=await setup();try{const movementId=await store.save(entry());db.exec("UPDATE movements SET amount_cents=11000,version=2 WHERE id='business-movement:gasto-ficticio'");await store.save(entry({existingMovementId:movementId,expectedMovementVersion:2,amountCents:11000,allocations:[{projectId:'h-p1',amountCents:7000},{projectId:'h-p2',amountCents:4000}]}),1,'Conciliación ficticia');const s=await store.snapshot();expect(s.entries[0].stale).toBe(false);expect(businessTotals(s.entries).expenseCents).toBe(11000);expect((await ledger.snapshot()).movements).toHaveLength(1);}finally{db.close();}});
 it('corregir clasificación y reparto conserva el movimiento e historial, con control de versión',async()=>{const {db,store,ledger}=await setup();try{await store.save(entry());const e=(await store.snapshot()).entries[0];await store.save(entry({existingMovementId:e.movementId,expectedMovementVersion:1,useKind:'mixed',businessBps:5000,justification:'Mitad comercial ficticia'}),1,'Revisión ficticia');const s=await store.snapshot();expect(s.entries[0]).toMatchObject({version:2,cpaStatus:'pending'});expect(businessTotals(s.entries).commercialExpenseCents).toBe(5000);expect((await ledger.snapshot()).movements).toHaveLength(1);expect(db.prepare('SELECT COUNT(*) AS n FROM business_ledger_events').get()).toMatchObject({n:1});}finally{db.close();}});
 it('cambios externos y movimientos eliminados quedan pendientes sin entrar en los totales',async()=>{const {db,store}=await setup();try{await store.save(entry());db.exec("UPDATE movements SET amount_cents=11000,version=version+1 WHERE id='business-movement:gasto-ficticio'");const s=await store.snapshot();expect(s.entries[0].stale).toBe(true);const r=businessExport(s,'h',null,[]);expect(r.totals.expenseCents).toBe(0);expect(r.rows.every(r=>!r.includedInTotals)).toBe(true);expect(r.pending.some(p=>p.includes('conciliar'))).toBe(true);db.exec("UPDATE movements SET deleted_at='ficticio' WHERE id='business-movement:gasto-ficticio'");expect(businessExport(await store.snapshot(),'h',null,[]).pending.some(p=>p.includes('eliminad'))).toBe(true);}finally{db.close();}});
 it('reservas separadas no crean gastos y cada cambio conserva su estado anterior',async()=>{const {db,store,ledger}=await setup();try{await store.reserve('h','tax',10000,'Reserva ficticia',0);await store.reserve('h','ivu',11500,'IVU ficticio',0);await store.reserve('h','payroll',0,'Sin nómina ficticia',0);await store.reserve('h','tax',15000,'Ajuste ficticio',1);const s=await store.snapshot();expect(s.reserves.map(r=>r.amountCents).sort((a,b)=>a-b)).toEqual([0,11500,15000]);expect((await ledger.snapshot()).movements).toHaveLength(0);await expect(store.reserve('h','tax',1,'Cambio concurrente ficticio',1)).rejects.toThrow('cambió');expect(businessExport(s,'h',null,[]).reserves).toHaveLength(3);}finally{db.close();}});
 it('expediente filtra titular/proyecto y protege fórmulas de CSV',async()=>{const {db,ledger,store}=await setup();try{await holder(ledger,'otro');await store.save(entry({description:'=SUM(A1:A2)'}));await store.save(entry({id:'otro-gasto',holderId:'otro',confirmSimilar:true,allocations:[{projectId:'otro-p1',amountCents:10000}]}));const r=businessExport(await store.snapshot(),'h','h-p1',[]);expect(r.rows).toHaveLength(1);expect(r.totals.expenseCents).toBe(6000);expect(r.csv).toContain("'=SUM(A1:A2)");expect(r.rows.every(r=>r.holderId==='h')).toBe(true);}finally{db.close();}});
 it('fallo en el reparto revierte también la creación del movimiento financiero',async()=>{const {db,store,ledger}=await setup();try{db.exec("CREATE TRIGGER fail_business_allocation BEFORE INSERT ON business_allocations BEGIN SELECT RAISE(ABORT,'interrupción ficticia'); END;");await expect(store.save(entry())).rejects.toThrow('interrupción');expect((await ledger.snapshot()).movements).toHaveLength(0);expect((await store.snapshot()).entries).toHaveLength(0);}finally{db.close();}});
 it('reabre movimientos, repartos y reservas de un archivo SQLite real',async()=>{const folder=mkdtempSync(join(tmpdir(),'negocio-ledger-ficticio-'));let db=new DatabaseSync(join(folder,'local.db'));try{await migrate(adapter(db));let ledger=new MoneyStore(adapter(db));await holder(ledger);let store=new BusinessLedgerStore(ledger,today);await store.save(entry());await store.reserve('h','tax',1000,'Ficticio',0);const before=await store.snapshot();db.close();db=new DatabaseSync(join(folder,'local.db'));await migrate(adapter(db));ledger=new MoneyStore(adapter(db));store=new BusinessLedgerStore(ledger,today);expect(await store.snapshot()).toEqual(before);}finally{db.close();rmSync(folder,{recursive:true,force:true});}});
 it('respaldo actual conserva registros y reservas; respaldo 10 conserva perfiles y deja registros vacíos',async()=>{const {db,store,ledger}=await setup();try{const backups=new BackupStore(ledger),legacy=await legacySetup();const oldTables=Object.fromEntries(BACKUP_TABLES_V10.map(t=>{const names=legacy.db.prepare(`PRAGMA table_info("${t}")`).all().map(c=>String(c.name));return [t,{columns:names,rows:legacy.db.prepare(`SELECT * FROM "${t}" ORDER BY rowid`).all()}];}));legacy.db.close();const old={format:'EduMoney-local-data',schema:10,createdAt:new Date().toISOString(),tables:oldTables};await store.save(entry());await store.reserve('h','ivu',50,'Ficticio',0);const current=await backups.snapshot();await backups.restore(current,'RESTAURAR');expect((await store.snapshot()).entries).toHaveLength(1);expect((await store.snapshot()).reserves).toHaveLength(1);await backups.restore(old,'RESTAURAR');expect((await store.snapshot()).holders).toHaveLength(1);expect((await store.snapshot()).entries).toHaveLength(0);expect((await store.snapshot()).reserves).toHaveLength(0);}finally{db.close();}});
 it('migración 10→11 es atómica y conserva perfiles',async()=>{const {db,ledger}=await legacySetup();try{const sql=adapter(db);await expect(migrate({...sql,execAsync:async s=>{await sql.execAsync(s);if(s.includes('CREATE TABLE business_entries'))throw Error('interrupción ficticia');}})).rejects.toThrow('interrupción');expect(db.prepare('PRAGMA user_version').get()).toMatchObject({user_version:10});await migrate(sql);expect((await new BusinessStore(ledger).snapshot()).holders).toHaveLength(1);expect(db.prepare('PRAGMA user_version').get()).toMatchObject({user_version:24});}finally{db.close();}});
 it('ejemplo CPA reúne los tres casos y sus totales comprobados independientemente',async()=>{const {db,store,ledger}=await setup();try{
  await store.save(entry());
  const mixedId=await store.save(entry({id:'mixto-ficticio',description:'Recibo mixto ficticio',amountCents:5500,useKind:'mixed',businessBps:3750,justification:'37.5% comercial ficticio, pendiente de revisión',allocations:[{projectId:'h-p1',amountCents:3300},{projectId:'h-p2',amountCents:2200}]}));
  await store.save(entry({id:'deposito-ficticio',description:'Depósito neto ficticio',kind:'income',amountCents:96500,grossCents:100000,commissionCents:10000,refundCents:5000,ivuCents:11500,allocations:[{projectId:'h-p1',amountCents:60000},{projectId:'h-p2',amountCents:36500}]}));
  const docs=new DocumentStore(ledger,async s=>createHash('sha256').update(s).digest('hex'),today);
  await docs.save({id:'comprobante-mixto-ficticio',kind:'attachment',source:'manual',description:'Comprobante mixto ficticio',date:today(),amountCents:5500,notes:'Datos ficticios: 37.5% comercial; no confirma deducibilidad.',rawText:null,image:null,keepImage:false,movementId:mixedId,billId:null,expectedMovementVersion:1,expectedBillVersion:null,categoryId:null,paymentMethod:null,supersedesId:null,expectedDocumentVersion:null,confirmSimilar:false,reviewed:true});
  await store.reserve('h','tax',10000,'Reserva ficticia elegida manualmente',0);await store.reserve('h','ivu',11500,'Reserva ficticia de IVU; no es remesa',0);await store.reserve('h','payroll',0,'Cero confirmado para este escenario ficticio',0);
  const report=businessExport(await store.snapshot(),'h',null,['comprobante-mixto-ficticio']);
  expect(report.totals).toEqual({receivedCents:96500,expenseCents:15500,commercialExpenseCents:12063,pendingExpenseCents:0,grossCents:100000,commissionCents:10000,refundCents:5000,ivuCents:11500,pendingIncomeCount:0});
  expect(report.rows.filter(r=>r.kind==='expense').reduce((n,r)=>n+r.amountCents,0)).toBe(15500);expect(report.rows.filter(r=>r.kind==='expense').reduce((n,r)=>n+(r.commercialCents??0),0)).toBe(12063);
  if(process.env.EDUMONEY_BUSINESS_REPORT==='1'){writeFileSync('/tmp/edumoney-negocio2-ficticio.json',JSON.stringify({...report,copies:[]},null,2));writeFileSync('/tmp/edumoney-negocio2-ficticio.csv',report.csv);}
 }finally{db.close();}});

});
it('permite registrar un movimiento comercial sin descripción',async()=>{
 const {db,store,ledger}=await setup();try{await store.save(entry({description:''}));expect((await ledger.snapshot()).movements[0].description).toBe('');}finally{db.close();}
});

describe('CPA export date scope',()=>{
 it('keeps all dates as the unchanged default; includes both endpoints and counts allocation rows',async()=>{
  const {db,store}=await setup();
  try{
   for(const [id,date] of [['before','2024-02-27'],['from','2024-02-28'],['leap','2024-02-29'],['to','2024-03-01'],['after','2024-03-02']] as const)
    await store.save(entry({id,date,description:id}));
   const s=await store.snapshot();
   const all=businessExport(s,'h',null,[]);
   expect(all.rows).toHaveLength(10);
   expect(all).not.toHaveProperty('period');
   const period={from:'2024-02-28',to:'2024-03-01'};
   const report=businessExport(s,'h',null,[],period);
   expect(report.period).toEqual(period);
   expect(new Set(report.rows.map(r=>r.date))).toEqual(new Set(['2024-02-28','2024-02-29','2024-03-01']));
   expect(report.rows).toHaveLength(6);
   expect(report.csv.split('\r\n')).toHaveLength(7);
   expect(report.totals.expenseCents).toBe(30000);
   expect(businessExport(s,'h','h-p1',[],period).totals.expenseCents).toBe(18000);
   expect(businessExport(s,'h',null,[],{from:'2024-02-29',to:'2024-02-29'}).rows).toHaveLength(2);
  }finally{db.close();}
 });
 it('rejects absent, non-Gregorian, noncanonical and reversed bounds without falling back to all dates',async()=>{
  const {db,store}=await setup();
  try{
   const s=await store.snapshot();
   for(const [from,to] of [['','2024-02-29'],['2024-02-29',''],['2023-02-29','2024-01-01'],['2024-04-31','2024-05-01'],['2024-2-01','2024-03-01'],['2024-02-28T00:00:00Z','2024-03-01'],['2024-03-02','2024-03-01']])
    expect(()=>businessExport(s,'h',null,[],{from,to})).toThrow(/Desde|fechas/);
   const empty=businessExport(s,'h',null,[],{from:'2024-02-29',to:'2024-02-29'});
   expect(empty.rows).toHaveLength(0);
   expect(empty.csv.split('\r\n')).toHaveLength(1);
  }finally{db.close();}
 });
 it('scopes transactions, document links, pending detail, totals and reference data without guessing historical reserves',async()=>{
  const {db,store,ledger}=await setup();
  try{
   await holder(ledger,'outside');
   const inId=await store.save(entry({id:'in-period',date:'2026-11-03',description:'in period',allocations:[{projectId:'h-p1',amountCents:10000}]}));
   const outId=await store.save(entry({id:'out-of-range',date:'2026-11-02',description:'secret earlier transaction',allocations:[{projectId:'h-p2',amountCents:10000}]}));
   await store.save(entry({id:'other-holder',holderId:'outside',date:'2026-11-03',description:'outside holder',confirmSimilar:true,allocations:[{projectId:'outside-p1',amountCents:10000}]}));
   await store.reserve('h','ivu',4321,'Current reserve, not historical',0);
   const s=await store.snapshot();
   const receipt=(id:string,movementId:string)=>({id,movementId,billId:null,sha256:'',encryptedPath:'local:'+id,supersedesId:null,status:'pending',source:'manual' as const,kind:'attachment' as const,description:id,date:'2026-11-08',amountCents:10000,notes:'',mime:'image/jpeg',createdAt:null,deletedAt:null,copyDeletedAt:null,version:1});
   s.documents=[receipt('related-later-dated-receipt',inId),receipt('unrelated-receipt',outId)];
   s.projects=s.projects.map(p=>({...p,dbaId:p.id==='h-p1'?'necessary-dba':p.id==='h-p2'?'outside-dba':null}));
   s.dbas=[{id:'necessary-dba',holderId:'h',name:'Necessary'},{id:'outside-dba',holderId:'h',name:'Outside'}];
   const period={from:'2026-11-03',to:'2026-11-03'};
   const r=businessExport(s,'h',null,s.documents.map(d=>d.id),period);
   expect(r.rows).toHaveLength(1);
   expect(r.rows[0].documentIds).toBe('related-later-dated-receipt');
   expect(r.documents.map(d=>d.id)).toEqual(['related-later-dated-receipt']);
   expect(businessExport(s,'h',null,[],period).documents).toEqual([]);
   expect(r.projects.map(p=>p.id)).toEqual(['h-p1']);
   expect(r.dbas.map(d=>d.id)).toEqual(['necessary-dba']);
   expect(r.pending.join(' ')).not.toMatch(/out-of-range|other-holder/);
   expect(r.totals.expenseCents).toBe(10000);
   expect(r.reserves).toEqual([]);
   expect(businessExport(s,'h',null,[]).reserves).toHaveLength(1);
  }finally{db.close();}
 });
});
