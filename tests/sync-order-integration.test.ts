import { expect, it, vi } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { cents } from '../src/core/money';
import type { LedgerMovement } from '../src/modules/money/types';
import { handleSync } from '../web-server/sync.mjs';


 it('syncs real data despite a local row-order change but never replaces divergent edits',async()=>{
  const rows = new Map<string, { bytes: Uint8Array; tag: string }>(); let version = 0;
  const BUCKET = { async get(key: string) { const r = rows.get(key); return r ? { body: new Blob([new Uint8Array(r.bytes)]).stream(), httpEtag: r.tag } : null; }, async put(key: string, bytes: Uint8Array, options: { onlyIf: Headers }) { const old = rows.get(key); if (options.onlyIf.get('If-None-Match') === '*' && old || options.onlyIf.has('If-Match') && old?.tag !== options.onlyIf.get('If-Match')) return null; const tag = `"${(++version).toString(16)}"`; rows.set(key, { bytes, tag }); return { httpEtag: tag }; } };
  vi.stubGlobal('fetch', async (path: string, init: RequestInit) => {const result=await handleSync(new Request(new URL(path, 'https://edumoney.test'), init), { BUCKET });if(init?.method!=='PUT'&&result.status===200){const h=new Headers(result.headers);h.set('ETag','W/'+h.get('ETag'));return new Response(result.body,{status:result.status,headers:h});}return result;});
  vi.stubGlobal('isSecureContext', true); vi.stubGlobal('navigator', { locks: { request: async (_n: string, _o: unknown, f: (lock: object) => Promise<void>) => f({}) }, storage: { persist: async () => true } });
  async function device() { vi.resetModules(); const idb = new IDBFactory(); vi.stubGlobal('indexedDB', idb); const vault = await import('../src/web/vault'); await vault.unlockWebVault('Contraseña-FICTICIA-2026'); const sync = await import('../src/web/sync'); const { getMoneyStore } = await import('../src/modules/money/localStore'); const status=await import('../src/web/autoSyncStatus');return { idb, sync, status, store: await getMoneyStore() }; }

 const a=await device();await a.sync.configureAccountSync('FICTICIO-order','1'.repeat(64),true);
 const entry=(id:string,amount:number):LedgerMovement=>({id,idempotencyKey:id,kind:'income',amountCents:cents(amount),currency:'USD',date:'2026-12-09',description:'FICTICIO '+id,categoryId:null,paymentMethod:'cash',taxReview:false,useKind:'personal',grossCents:null,withholdingCents:null,createdAt:'2026-12-09T00:00:00Z',updatedAt:'2026-12-09T00:00:00Z',deletedAt:null,incomeType:'manual',scheduleId:null,occurrenceDate:null,version:1});
 await a.store.create(entry('a',10000));await a.sync.synchronize();
 const b=await device();await b.sync.configureAccountSync('FICTICIO-order','1'.repeat(64),true);await b.sync.synchronize();await b.store.create(entry('b',20000));await b.sync.synchronize();
 vi.stubGlobal('indexedDB',a.idb);await a.store.transaction(async db=>{const rows=await db.getAllAsync<Record<string,string|number|null>>('SELECT * FROM categories ORDER BY rowid');await db.runAsync('DELETE FROM categories');const columns=Object.keys(rows[0]);for(const row of rows.reverse())await db.runAsync('INSERT INTO categories('+columns.join(',')+') VALUES('+columns.map(()=>'?').join(',')+')',...columns.map(c=>row[c]));});
 const received=await a.sync.synchronize();expect(received.conflict).toBeUndefined();expect((await a.store.snapshot()).movements.map(m=>m.id).sort()).toEqual(['a','b']);expect(a.status.autoSyncSnapshot().state).toBe('saved');
 await a.store.create(entry('a2',30000));await a.sync.synchronize();vi.stubGlobal('indexedDB',b.idb);await b.store.create(entry('b2',40000));const divergent=await b.sync.synchronize();expect(divergent.conflict).toBeTruthy();expect(b.status.autoSyncSnapshot().state).toBe('conflict');expect((await b.store.snapshot()).movements.map(m=>m.id)).not.toContain('a2');expect((await b.store.snapshot()).movements.map(m=>m.id)).toContain('b2');vi.unstubAllGlobals();
 },45000);
