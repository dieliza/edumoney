import {schemaV25} from '../../storage/schemaV25';
import {schemaV24} from '../../storage/schemaV24';
import {schemaV23} from '../../storage/schemaV23';
import {fillGoalTrackStart} from '../../storage/schemaV21';
import {validatePlan} from '../budget/domain';
import {readFundData} from '../funds/read';
import {validateFundIntegrity} from '../funds/domain';
import type { MoneyStore,SqlDb } from '../money/store';
import { UserInputError } from '../../core/errors';
import { schemaV1 } from '../../storage/schema';
import { schemaV2 } from '../../storage/schemaV2';
import { schemaV3 } from '../../storage/schemaV3';
import { schemaV4 } from '../../storage/schemaV4';
import { schemaV5 } from '../../storage/schemaV5';
import { schemaV6 } from '../../storage/schemaV6';
import { schemaV7 } from '../../storage/schemaV7';
import { schemaV8 } from '../../storage/schemaV8';
import { schemaV9 } from '../../storage/schemaV9';
import { schemaV10 } from '../../storage/schemaV10';
import { schemaV11 } from '../../storage/schemaV11';
import { schemaV12 } from '../../storage/schemaV12';
import { schemaV13 } from '../../storage/schemaV13';
import { schemaV14 } from '../../storage/schemaV14';
import { schemaV15 } from '../../storage/schemaV15';
import { schemaV16 } from '../../storage/schemaV16';
import { schemaV17 } from '../../storage/schemaV17';
import { schemaV18 } from '../../storage/schemaV18';
import {schemaV20} from '../../storage/schemaV20';
import { schemaV19 } from '../../storage/schemaV19';
export const BACKUP_TABLES_V9=[...new Set([...`${schemaV1}${schemaV2}${schemaV3}${schemaV4}${schemaV5}${schemaV6}${schemaV7}${schemaV8}${schemaV9}`.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1]))].sort();
export const BACKUP_TABLES_V10=[...BACKUP_TABLES_V9,...[...schemaV10.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V11=[...BACKUP_TABLES_V10,...[...schemaV11.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V12=[...BACKUP_TABLES_V11,...[...schemaV12.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V13=[...BACKUP_TABLES_V12,...[...schemaV13.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V14=[...BACKUP_TABLES_V13,...[...schemaV14.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V15=[...BACKUP_TABLES_V14,...[...schemaV15.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V16=[...BACKUP_TABLES_V15,...[...schemaV16.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V17=[...BACKUP_TABLES_V16,...[...schemaV17.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V18=[...BACKUP_TABLES_V17,...[...schemaV18.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V19=[...BACKUP_TABLES_V18,...[...schemaV19.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V22=[...BACKUP_TABLES_V19,...[...schemaV20.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V23=[...BACKUP_TABLES_V22,...[...schemaV23.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES_V24=[...BACKUP_TABLES_V23,...[...schemaV24.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
export const BACKUP_TABLES=[...BACKUP_TABLES_V24,...[...schemaV25.matchAll(/CREATE TABLE (\w+)/g)].map(m=>m[1])].sort();
const tablesFor=(schema:9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25)=>schema===9?BACKUP_TABLES_V9:schema===10?BACKUP_TABLES_V10:schema===11?BACKUP_TABLES_V11:schema===12?BACKUP_TABLES_V12:schema===13?BACKUP_TABLES_V13:schema===14?BACKUP_TABLES_V14:schema===15?BACKUP_TABLES_V15:schema===16?BACKUP_TABLES_V16:schema===17?BACKUP_TABLES_V17:schema===18?BACKUP_TABLES_V18:schema===19?BACKUP_TABLES_V19:schema<=22?BACKUP_TABLES_V22:schema===23?BACKUP_TABLES_V23:schema===24?BACKUP_TABLES_V24:BACKUP_TABLES;
type Cell=string|number|null;
export interface BackupPayload {format:'EduMoney-local-data';schema:9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25;createdAt:string;tables:Record<string,{columns:string[];rows:Record<string,Cell>[]}>}
async function columns(db:SqlDb,table:string){return (await db.getAllAsync<{name:string}>(`PRAGMA table_info("${table}")`)).map(c=>c.name);}
export function validatePayload(value:unknown):asserts value is BackupPayload{const p=value as BackupPayload;if(!p||p.format!=='EduMoney-local-data'||![9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25].includes(p.schema)||!p.tables||typeof p.createdAt!=='string'||JSON.stringify(Object.keys(p.tables).sort())!==JSON.stringify(tablesFor(p.schema)))throw new UserInputError('Respaldo de datos incompatible con esta versión de EduMoney.');for(const table of tablesFor(p.schema)){const t=p.tables[table];if(!Array.isArray(t?.columns)||!t.columns.length||t.columns.some(c=>typeof c!=='string'||!/^\w+$/.test(c))||new Set(t.columns).size!==t.columns.length||!Array.isArray(t.rows)||t.rows.length>200000)throw new UserInputError('Estructura de respaldo no válida.');for(const row of t.rows){if(!row||Array.isArray(row)||JSON.stringify(Object.keys(row).sort())!==JSON.stringify([...t.columns].sort()))throw new UserInputError('Columnas del respaldo no válidas.');for(const cell of Object.values(row))if(cell!==null&&typeof cell!=='string'&&(typeof cell!=='number'||!Number.isSafeInteger(cell)))throw new UserInputError('Valor de respaldo no compatible.');}}}
export class BackupStore{
 constructor(private ledger:MoneyStore){}
 snapshot():Promise<BackupPayload>{return this.ledger.read(async db=>{const tables:BackupPayload['tables']={};for(const t of BACKUP_TABLES)tables[t]={columns:await columns(db,t),rows:await db.getAllAsync<Record<string,Cell>>(`SELECT * FROM "${t}" ORDER BY rowid`)};return {format:'EduMoney-local-data',schema:25,createdAt:new Date().toISOString(),tables};});}
 async restore(payload:unknown,confirmation:string,expectedTables?:string,canRestore?:()=>boolean){const checkReceive=()=>{if(canRestore&&!canRestore())throw Object.assign(new UserInputError('Actualización pendiente mientras editas.'),{code:'SYNC_RECEIVE_DEFERRED'});};if(confirmation!=='RESTAURAR')throw new UserInputError('Escribe RESTAURAR para confirmar el reemplazo de los datos locales.');validatePayload(payload);return this.ledger.transaction(async db=>{checkReceive();if(expectedTables!==undefined){const current:BackupPayload['tables']={};for(const t of BACKUP_TABLES)current[t]={columns:await columns(db,t),rows:await db.getAllAsync<Record<string,Cell>>(`SELECT * FROM "${t}" ORDER BY rowid`)};if(JSON.stringify(current)!==expectedTables)throw new UserInputError('Los datos locales cambiaron mientras se sincronizaba. Revisa y vuelve a sincronizar; no se reemplazó nada.');}for(const t of tablesFor(payload.schema))if(JSON.stringify(payload.tables[t].columns)!==JSON.stringify((await columns(db,t)).filter(c=>!(t==='goals'&&((payload.schema<=20&&['cadence_detail','track_start_date','celebrated_target_cents'].includes(c))||(payload.schema<=21&&c==='cadence_yearly'))))))throw new UserInputError('Las columnas no corresponden al esquema instalado.');await db.execAsync('PRAGMA defer_foreign_keys=ON;');for(const t of BACKUP_TABLES)if(t!=='wellbeing_choices'||payload.schema>=25)await db.runAsync(`DELETE FROM "${t}"`);for(const t of tablesFor(payload.schema)){const data=payload.tables[t];const sql=`INSERT INTO "${t}"(${data.columns.map(c=>`"${c}"`).join(',')}) VALUES(${data.columns.map(()=>'?').join(',')})`;for(const row of data.rows)await db.runAsync(sql,...data.columns.map(c=>row[c]));}await db.execAsync(fillGoalTrackStart);if((await db.getAllAsync('PRAGMA foreign_key_check;')).length)throw new UserInputError('El respaldo tiene referencias incompletas. Se conservan los datos anteriores.');validateFundIntegrity(await readFundData(db));for(const p of await db.getAllAsync<{plan_json:string;original_json:string|null;month:string;scope:string}>('SELECT plan_json,original_json,month,scope FROM budget_plans')){const plan=JSON.parse(p.plan_json);validatePlan(plan);if(plan.month!==p.month||plan.scope!==p.scope)throw new UserInputError('Presupuesto incompatible en el respaldo.');if(p.original_json)validatePlan(JSON.parse(p.original_json));}const integrity=await db.getFirstAsync<{integrity_check:string}>('PRAGMA integrity_check;');if(integrity?.integrity_check!=='ok')throw new UserInputError('No se pudo verificar la integridad del respaldo.');checkReceive();});}
}
