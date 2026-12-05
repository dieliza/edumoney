import {readIraHomeHistory} from './pr-2026-ira-home-history';
import {readIraTaxYear} from './pr-2026-ira-source';
import { MoneyStore } from '../money/store';
import { TaxStore,readTaxSnapshot } from '../tax/store';
import { UserInputError } from '../../core/errors';
import { validateClosure,type Closure } from './engine';
export interface SavedClosure {closure:Closure;fingerprint:string;version:number;updatedAt:string}
export class ClosureStore {
 constructor(private ledger:MoneyStore){}
 async source(year:number){if(year<2026)return new TaxStore(this.ledger).snapshot(year);const [source,ira,history]=await Promise.all([new TaxStore(this.ledger).snapshot(year),year===2026?this.ledger.read(db=>readIraTaxYear(db,year)):Promise.resolve(undefined),this.ledger.read(db=>readIraHomeHistory(db,year))]);return {...source,...ira?{ira}:{},...history.obligations.length||history.problems.length?{iraHomeHistory:history}:{}};}
 async get(year:number){return this.ledger.read(async db=>{const r=await db.getFirstAsync<{answers:string;fingerprint:string;version:number;updatedAt:string}>('SELECT answers_json AS answers,source_fingerprint AS fingerprint,version,updated_at AS updatedAt FROM tax_closures WHERE tax_year=?',year);return r?{closure:JSON.parse(r.answers) as Closure,fingerprint:r.fingerprint,version:r.version,updatedAt:r.updatedAt}:null;});}
 async save(c:Closure,fingerprint:string,version:number,reason:string){
  validateClosure(c);
  if(!reason.trim()||reason.length>2000||!fingerprint||fingerprint.length>2000000)throw new UserInputError('Indica un motivo y vuelve a abrir el expediente.');
  return this.ledger.transaction(async db=>{
   const old=await db.getFirstAsync<{version:number;answers:string}>('SELECT version,answers_json AS answers FROM tax_closures WHERE tax_year=?',c.year);
   if((old?.version??0)!==version)throw new UserInputError('La entrevista cambió. Vuelve a abrirla.');
   for(const id of c.sourceIds)if(!await db.getFirstAsync('SELECT id FROM tax_statements WHERE id=? AND tax_year=?',id,c.year))throw new UserInputError('La referencia no pertenece al expediente de este año.');
   if(c.year>=2026){
    const source=await readTaxSnapshot(db,c.year),ira=c.year===2026?await readIraTaxYear(db,c.year):undefined,history=await readIraHomeHistory(db,c.year);
    if(JSON.stringify({...source,...ira?{ira}:{},...history.obligations.length||history.problems.length?{iraHomeHistory:history}:{}})!==fingerprint)throw new UserInputError('El expediente cambió mientras revisabas. Actualiza las fuentes y vuelve a guardar; tu borrador sigue abierto.');
   }
   await db.runAsync('INSERT INTO tax_closure_events(tax_year,reason,before_json,recorded_at) VALUES(?,?,?,?)',c.year,reason.trim(),JSON.stringify(old),new Date().toISOString());
   await db.runAsync('INSERT INTO tax_closures(tax_year,answers_json,source_fingerprint,version,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(tax_year) DO UPDATE SET answers_json=excluded.answers_json,source_fingerprint=excluded.source_fingerprint,version=excluded.version,updated_at=excluded.updated_at',c.year,JSON.stringify(c),fingerprint,version+1,new Date().toISOString());
  });
 }
}
