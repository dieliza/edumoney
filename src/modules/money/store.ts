import {scopedMovements,type ScopeEntry} from './scopedMovements';
import {recordExpenseGuide,readExpenseGuides} from '../tax/guideStore';
import type {ExpenseAnswers} from '../tax/expenseGuide';
import {notifyDataCommitted} from '../../storage/changeEvents';
import { UserInputError } from '../../core/errors';
import type { Movement } from '../../core/models';
import { MovementRepository } from './repository';
import { cents } from '../../core/money';
import { localToday, nextOccurrence, possibleDuplicates, validDate, validMonth, validateMovement } from './domain';
import type { Budget, Category, IncomeSchedule, LedgerMovement, Snapshot } from './types';
export interface SqlDb {
    execAsync(sql: string): Promise<void>;
    runAsync(sql: string, ...params: (string | number | null)[]): Promise<{
        changes: number;
    }>;
    getAllAsync<T>(sql: string, ...params: (string | number | null)[]): Promise<T[]>;
    getFirstAsync<T>(sql: string, ...params: (string | number | null)[]): Promise<T | null>;
}
export class DuplicateMovementError extends UserInputError {
    constructor() { super('Ya hay una transacción con la misma fecha, descripción e importe. Revisa el historial antes de guardar otro.'); }
}
export const movementSelect = `SELECT id,idempotency_key AS idempotencyKey,kind,amount_cents AS amountCents,currency,date,description,
 category_id AS categoryId,payment_method AS paymentMethod,tax_review AS taxReview,use_kind AS useKind,gross_cents AS grossCents,
 withholding_cents AS withholdingCents,created_at AS createdAt,updated_at AS updatedAt,deleted_at AS deletedAt,
 income_type AS incomeType,schedule_id AS scheduleId,occurrence_date AS occurrenceDate,version FROM movements`;
const scheduleSelect = `SELECT id,description,amount_cents AS amountCents,category_id AS categoryId,payment_method AS paymentMethod,
 cadence,interval_count AS intervalCount,anchor_date AS anchorDate,next_date AS nextDate,active FROM income_schedules`;
export const readMovement = (m: LedgerMovement): LedgerMovement => ({ ...m, taxReview: !!m.taxReview });
const canonical = (m: LedgerMovement) => JSON.stringify([m.kind, m.amountCents, m.date, m.description, m.categoryId, m.paymentMethod, m.taxReview, m.useKind, m.grossCents, m.withholdingCents, m.incomeType, m.scheduleId, m.occurrenceDate]);
/** Una sola instancia serializa lecturas y escrituras de esta conexión cifrada. */
export class MoneyStore {
    private queue: Promise<unknown> = Promise.resolve();
    constructor(private db: SqlDb) { }
    private serialized<T>(task: () => Promise<T>): Promise<T> { const next = this.queue.then(task); this.queue = next.catch(() => undefined); return next; }
    private write<T>(task: () => Promise<T>): Promise<T> {
        return this.serialized(async () => {
            await this.db.execAsync('BEGIN IMMEDIATE;');
            try {
                const result = await task();
                await this.db.execAsync('COMMIT;');
                notifyDataCommitted();
                return result;
            }
            catch (e) {
                await this.db.execAsync('ROLLBACK;');
                throw e;
            }
        });
    }
    /** Los módulos comparten esta cola y conexión: no abrir transacciones anidadas ni conexiones sin clave. */
    read<T>(task: (db: SqlDb) => Promise<T>): Promise<T> { return this.serialized(() => task(this.db)); }
    transaction<T>(task: (db: SqlDb) => Promise<T>): Promise<T> { return this.write(() => task(this.db)); }
    private async movements() { return (await this.db.getAllAsync<LedgerMovement>(movementSelect + ' ORDER BY date DESC, created_at DESC')).map(readMovement); }
    async snapshot(personal = false): Promise<Snapshot> {
        return this.serialized(async () => {
        const entries=personal?await this.db.getAllAsync<ScopeEntry>('SELECT movement_id AS movementId,movement_version AS movementVersion,kind,use_kind AS useKind,business_bps AS businessBps FROM business_entries'):[];
        return ({
            movements: personal ? scopedMovements(await this.movements(),entries).filter(m=>m.useKind!=='business') : await this.movements(),
            categories: (await this.db.getAllAsync<Category>('SELECT id,name,kind,archived FROM categories ORDER BY kind,name')).map(c => ({ ...c, archived: !!c.archived })),
            budgets: await this.db.getAllAsync<Budget>('SELECT month,category_id AS categoryId,amount_cents AS amountCents FROM monthly_budgets'),
            schedules: (await this.db.getAllAsync<IncomeSchedule>(scheduleSelect + ' ORDER BY next_date')).map(s => ({ ...s, active: !!s.active })),
            commitments: await this.db.getAllAsync(`SELECT b.id,b.due_date AS dueDate,MAX(0,b.amount_cents-COALESCE(SUM(p.amount_cents),0)) AS outstandingCents
    FROM bills b LEFT JOIN bill_payments p ON p.bill_id=b.id AND NOT EXISTS(SELECT 1 FROM bill_payment_reversals r WHERE r.payment_id=p.id) WHERE b.voided_at IS NULL GROUP BY b.id HAVING outstandingCents>0`),
        });});
    }
    private async validateCategory(m: LedgerMovement) {
        if (!m.categoryId)
            return;
        const category = await this.db.getFirstAsync<Category>('SELECT id,name,kind,archived FROM categories WHERE id=?', m.categoryId);
        if (!category || !['income', 'expense'].includes(m.kind) || category.kind !== m.kind)
            throw new UserInputError('La categoría no corresponde a la transacción.');
        // Una categoría archivada conserva su historia; no se permite en movimientos nuevos.
        if (category.archived) {
            const old = await this.db.getFirstAsync<{
                categoryId: string;
            }>('SELECT category_id AS categoryId FROM movements WHERE id=?', m.id);
            if (old?.categoryId !== m.categoryId)
                throw new UserInputError('Selecciona una categoría activa.');
        }
    }
    private async insert(m: LedgerMovement) {
        await new MovementRepository(this.db).create(m as Movement);
        await this.db.runAsync('UPDATE movements SET income_type=?,schedule_id=?,occurrence_date=? WHERE id=?', m.incomeType, m.scheduleId, m.occurrenceDate, m.id);
    }
    expenseGuide(id:string,year:number){return this.read(async db=>(await readExpenseGuides(db,year)).find(g=>g.movementId===id));}
    async create(m: LedgerMovement, allowDuplicate = false, schedule?: IncomeSchedule, expenseAnswers?:ExpenseAnswers): Promise<void> {
        validateMovement(m);
        return this.write(async () => {
            const previous = await this.db.getFirstAsync<LedgerMovement>(movementSelect + ' WHERE idempotency_key=?', m.idempotencyKey);
            if (previous) {
                if (canonical(readMovement(previous)) === canonical(m))
                    return;
                throw new UserInputError('Este identificador ya pertenece a otra operación.');
            }
            if (!allowDuplicate && possibleDuplicates(m, await this.movements()).length)
                throw new DuplicateMovementError();
            await this.validateCategory(m);
            if (schedule) {
                if (m.kind !== 'income' || m.incomeType !== 'recurring' || m.scheduleId !== schedule.id || m.occurrenceDate !== m.date || schedule.nextDate !== m.date || schedule.anchorDate !== m.date || schedule.amountCents !== m.amountCents || schedule.description !== m.description || schedule.categoryId !== m.categoryId || schedule.paymentMethod !== m.paymentMethod)
                    throw new UserInputError('La recurrencia no corresponde al ingreso.');
                const next = nextOccurrence(schedule);
                await this.db.runAsync(`INSERT INTO income_schedules(id,description,amount_cents,category_id,payment_method,cadence,interval_count,anchor_date,next_date) VALUES(?,?,?,?,?,?,?,?,?)`, schedule.id, schedule.description, schedule.amountCents, schedule.categoryId, schedule.paymentMethod, schedule.cadence, schedule.intervalCount, schedule.anchorDate, next);
            }
            else if (m.scheduleId || m.incomeType === 'recurring')
                throw new UserInputError('Confirma los ingresos recurrentes desde su fecha prevista.');
            await this.insert(m);
            if(m.kind==='expense'&&(expenseAnswers||m.useKind==='business'||m.useKind==='mixed'))await recordExpenseGuide(this.db,m,expenseAnswers??{use:m.useKind,topic:'unknown',paid:'unknown',reimbursed:'unknown',eligible:'unknown',purpose:'',businessPercent:'',personalOnly:'unknown'});
        });
    }
    /** Atomic commercial capture using existing movement, holder, project and ledger tables. */
    async saveCommercial(input:LedgerMovement,holderId:string,allowDuplicate=false,expenseAnswers?:ExpenseAnswers){
        if(input.kind!=='income'&&input.kind!=='expense')throw new UserInputError('Comercial corresponde a un gasto o ingreso.');
        if(input.scheduleId||input.incomeType==='recurring')throw new UserInputError('Los cobros programados conservan su registro original. Registra el comercial como cobro recibido.');
        const m={...input,useKind:'business' as const};
        validateMovement(m);if(m.date>localToday())throw new UserInputError('Elige la fecha de un gasto o ingreso ya realizado.');
        return this.write(async()=>{
            if(!await this.db.getFirstAsync("SELECT id FROM business_holders WHERE id=? AND legal_form IN ('individual','llc')",holderId))throw new UserInputError('Selecciona un DBA o LLC de Negocio.');
            const previous=await this.db.getFirstAsync<LedgerMovement>(movementSelect+' WHERE idempotency_key=?',m.idempotencyKey);
            const entry=previous?await this.db.getFirstAsync<{holderId:string}>("SELECT holder_id AS holderId FROM business_entries WHERE movement_id=?",previous.id):null;
            if(entry){if(entry.holderId===holderId&&canonical(readMovement(previous!))===canonical(m))return;throw new UserInputError('Este registro ya pertenece a Negocio. Revísalo allí, sin duplicarlo ni cambiar su titular.');}
            if(previous&&(previous.id!==m.id||previous.version!==m.version||previous.deletedAt))throw new UserInputError('La transacción cambió. Vuelve a abrirla.');
            if(!allowDuplicate&&possibleDuplicates(m,await this.movements()).length)throw new DuplicateMovementError();
            await this.validateCategory(m);
            if(previous){await this.guardLinks(previous.id);await this.revision(readMovement(previous),'edit','Clasificación comercial confirmada');await this.db.runAsync('UPDATE movements SET kind=?,amount_cents=?,date=?,description=?,category_id=?,payment_method=?,use_kind=?,updated_at=?,version=version+1 WHERE id=?',m.kind,m.amountCents,m.date,m.description.trim(),m.categoryId,m.paymentMethod,'business',new Date().toISOString(),m.id);}
            else await this.insert(m);
            if(m.kind==='expense')await recordExpenseGuide(this.db,{...m,version:previous?previous.version+1:m.version},expenseAnswers??{use:'business',topic:'unknown',paid:'unknown',reimbursed:'unknown',eligible:'unknown',purpose:'',businessPercent:'',personalOnly:'unknown'});
            const projectId=`commercial-general:${holderId}`,entryId=`commercial-entry:${m.id}`,version=previous?previous.version+1:m.version;
            const project=await this.db.getFirstAsync<{id:string}>("SELECT id FROM business_projects WHERE holder_id=? AND (id=? OR lower(trim(name))='actividad comercial') ORDER BY rowid LIMIT 1",holderId,projectId);
            if(!project)await this.db.runAsync('INSERT INTO business_projects(id,holder_id,dba_id,name) VALUES(?,?,NULL,?)',projectId,holderId,'Actividad comercial');
            await this.db.runAsync("INSERT INTO business_entries(id,holder_id,movement_id,kind,movement_version,use_kind,business_bps,justification,cpa_status,gross_cents,commission_cents,refund_cents,ivu_cents,updated_at) VALUES(?,?,?,?,?,'business',NULL,?,'pending',NULL,NULL,NULL,NULL,?)",entryId,holderId,m.id,m.kind,version,'Cuenta Comercial seleccionada por el usuario',new Date().toISOString());
            await this.db.runAsync('INSERT INTO business_allocations(entry_id,holder_id,project_id,amount_cents) VALUES(?,?,?,?)',entryId,holderId,project?.id??projectId,m.amountCents);
        });
    }
    private async existing(id: string, version: number) {
        const m = await this.db.getFirstAsync<LedgerMovement>(movementSelect + ' WHERE id=?', id);
        if (!m || m.version !== version)
            throw new UserInputError('La transacción cambió. Cierra esta ficha y vuelve a abrirla.');
        return readMovement(m);
    }
    private async guardLinks(id: string, allowDocuments = false) {
        if(id.startsWith('payable:')||id.startsWith('payable-remit:'))throw new UserInputError('Corrige este pago desde Cuentas por pagar para conservar factura, retención e historial.');

        const linked = await this.db.getFirstAsync<{
            n: number;
        }>(`SELECT (
    (SELECT COUNT(*) FROM bill_payments WHERE movement_id=?)+(SELECT COUNT(*) FROM debt_payments WHERE movement_id=?)+
    (SELECT COUNT(*) FROM goal_contributions WHERE movement_id=?)+(SELECT COUNT(*) FROM documents WHERE movement_id=? AND ?=0)+
    (SELECT COUNT(*) FROM tax_records WHERE movement_id=?) +
    (SELECT COUNT(*) FROM tax_statement_movements l JOIN tax_statements s ON s.id=l.statement_id WHERE l.movement_id=? AND s.status NOT IN ('corrected','not_applicable'))) AS n`, id, id, id, id, Number(allowDocuments), id, id);
        if (linked?.n)
            throw new UserInputError('Esta transacción está vinculada a otra sección. Debe corregirse junto con su registro de origen.');
    }
    private async revision(m: LedgerMovement, action: string, reason: string) {
        if (!reason.trim() || reason.length > 240)
            throw new UserInputError('Escribe el motivo de la corrección (hasta 240 caracteres).');
        await this.db.runAsync('INSERT INTO movement_revisions(movement_id,action,reason,before_json,recorded_at) VALUES(?,?,?,?,?)', m.id, action, reason.trim(), JSON.stringify(m), new Date().toISOString());
    }
    async edit(m: LedgerMovement, reason = '', allowDuplicate = false, documentReview?: { id: string; version: number }, expenseAnswers?:ExpenseAnswers) {
        validateMovement(m);
        const auditReason=reason.trim()||'Edición guardada por el usuario';
        return this.write(async () => {
            const old = await this.existing(m.id, m.version);
            if (old.deletedAt)
                throw new UserInputError('Restaura la transacción antes de editarla.');
            if (old.idempotencyKey !== m.idempotencyKey || old.scheduleId !== m.scheduleId || old.occurrenceDate !== m.occurrenceDate || old.incomeType === 'recurring' && m.incomeType !== 'recurring')
                throw new UserInputError('No se pueden cambiar los vínculos de recurrencia.');
            if (old.scheduleId && m.kind !== 'income')
                throw new UserInputError('Un cobro recurrente debe conservar el tipo ingreso.');
            if (documentReview) {
                const doc = await this.db.getFirstAsync<{ version: number; status: string; deleted: string | null }>('SELECT version,status,deleted_at AS deleted FROM documents WHERE id=? AND movement_id=?', documentReview.id, m.id);
                if (!doc || doc.deleted || doc.status === 'corrected' || doc.version !== documentReview.version) throw new UserInputError('El comprobante cambió; abre su ficha actual antes de corregir.');
            }
            await this.guardLinks(m.id, !!documentReview);
            await this.validateCategory(m);
            if (!allowDuplicate && possibleDuplicates(m, await this.movements()).length)
                throw new DuplicateMovementError();
            await this.revision(old, 'edit', auditReason);
            await this.db.runAsync(`UPDATE movements SET kind=?,amount_cents=?,date=?,description=?,category_id=?,payment_method=?,tax_review=?,use_kind=?,gross_cents=?,withholding_cents=?,income_type=?,updated_at=?,version=version+1 WHERE id=?`, m.kind, m.amountCents, m.date, m.description.trim(), m.categoryId, m.paymentMethod, Number(m.taxReview), m.useKind, m.grossCents, m.withholdingCents, m.incomeType, new Date().toISOString(), m.id);
            if(expenseAnswers&&m.kind==='expense')await recordExpenseGuide(this.db,{...m,version:m.version+1},expenseAnswers);
            if (documentReview) {
                const docs = await this.db.getAllAsync<{ id: string }>("SELECT * FROM documents WHERE movement_id=? AND status<>'corrected' AND deleted_at IS NULL", m.id);
                for (const doc of docs) {
                    await this.db.runAsync('INSERT INTO document_events(document_id,reason,before_json,recorded_at) VALUES(?,?,?,?)', doc.id, 'Transacción corregida: ' + auditReason, JSON.stringify(doc), new Date().toISOString());
                    await this.db.runAsync("UPDATE documents SET status='pending',version=version+1 WHERE id=?", doc.id);
                }
            }
        });
    }
    /** History edits reuse the existing document-aware transaction and keep every other link guard. */
    async editFromHistory(m:LedgerMovement,allowDuplicate=false,expenseAnswers?:ExpenseAnswers){
        const document=await this.read(db=>db.getFirstAsync<{id:string;version:number}>("SELECT id,version FROM documents WHERE movement_id=? AND deleted_at IS NULL AND status<>'corrected' ORDER BY rowid DESC LIMIT 1",m.id));
        return this.edit(m,undefined,allowDuplicate,document??undefined,expenseAnswers);
    }
    /** Same reversible deletion and link guards as the detail view, without a confirmation prompt. */
    async deleteFromHistory(m:LedgerMovement){
        const document=await this.read(db=>db.getFirstAsync<{id:string;version:number}>("SELECT id,version FROM documents WHERE movement_id=? AND deleted_at IS NULL AND status<>'corrected' ORDER BY rowid DESC LIMIT 1",m.id));
        return this.setDeleted(m.id,m.version,true,m.kind==='income'?'Eliminación desde el historial de ingresos':'Eliminación desde el historial de gastos',document??undefined);
    }
    async setDeleted(id: string, version: number, deleted: boolean, reason: string, documentReview?: { id: string; version: number }) {
        return this.write(async () => {
            const old = await this.existing(id, version);
            if (!!old.deletedAt === deleted)
                return;
            if (documentReview) {
                const doc = await this.db.getFirstAsync<{ version: number; status: string; removed: string | null }>('SELECT version,status,deleted_at AS removed FROM documents WHERE id=? AND movement_id=?', documentReview.id, id);
                if (!doc || doc.removed || doc.status === 'corrected' || doc.version !== documentReview.version) throw new UserInputError('Abre el comprobante vigente antes de retirar o restaurar la transacción.');
            }
            await this.guardLinks(id, !!documentReview);
            await this.revision(old, deleted ? 'delete' : 'restore', reason);
            const now = new Date().toISOString();
            await this.db.runAsync('UPDATE movements SET deleted_at=?,updated_at=?,version=version+1 WHERE id=?', deleted ? now : null, now, id);
            if (documentReview) {
                const docs = await this.db.getAllAsync<{ id: string }>("SELECT * FROM documents WHERE movement_id=? AND status<>'corrected' AND deleted_at IS NULL", id);
                for (const doc of docs) {
                    await this.db.runAsync('INSERT INTO document_events(document_id,reason,before_json,recorded_at) VALUES(?,?,?,?)', doc.id, (deleted ? 'Transacción retirada: ' : 'Transacción restaurada: ') + reason.trim(), JSON.stringify(doc), now);
                    await this.db.runAsync("UPDATE documents SET status='pending',version=version+1 WHERE id=?", doc.id);
                }
            }
        });
    }
    async saveCategory(id: string, name: string, kind: 'income' | 'expense', archived = false) {
        return this.write(async () => {
            name = name.trim();
            if (!name || name.length > 60)
                throw new UserInputError('La categoría necesita un nombre de hasta 60 caracteres.');
            const old = await this.db.getFirstAsync<Category>('SELECT id,name,kind FROM categories WHERE id=?', id);
            if (old && old.kind !== kind)
                throw new UserInputError('La categoría debe conservar su tipo.');
            const duplicate = await this.db.getFirstAsync<Category>('SELECT id FROM categories WHERE lower(trim(name))=lower(?) AND kind=? AND id<>?', name, kind, id);
            if (duplicate)
                throw new UserInputError('Ya existe una categoría con ese nombre.');
            await this.db.runAsync('INSERT INTO categories(id,name,kind,archived) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,archived=excluded.archived', id, name, kind, Number(archived));
        });
    }
    async saveBudget(month: string, categoryId: string, amount: number | null) {
        return this.write(async () => {
            if (!validMonth(month))
                throw new UserInputError('Usa un mes AAAA-MM.');
            const category = await this.db.getFirstAsync<Category>('SELECT kind,archived FROM categories WHERE id=?', categoryId);
            if (!category || category.kind !== 'expense' || category.archived)
                throw new UserInputError('Selecciona una categoría de gasto activa.');
            if (amount === null) {
                await this.db.runAsync('DELETE FROM monthly_budgets WHERE month=? AND category_id=?', month, categoryId);
                return;
            }
            if (cents(amount) < 0)
                throw new UserInputError('El presupuesto no puede ser negativo.');
            await this.db.runAsync('INSERT INTO monthly_budgets(month,category_id,amount_cents) VALUES(?,?,?) ON CONFLICT(month,category_id) DO UPDATE SET amount_cents=excluded.amount_cents', month, categoryId, amount);
        });
    }
    async toggleSchedule(id: string, active: boolean) { return this.write(async () => { await this.db.runAsync('UPDATE income_schedules SET active=? WHERE id=?', Number(active), id); }); }
    async confirmSchedule(scheduleId: string, expectedDate: string, id: string, today: string) {
        return this.write(async () => {
            if (!validDate(today) || !validDate(expectedDate))
                throw new UserInputError('Fecha no válida.');
            const s = await this.db.getFirstAsync<IncomeSchedule>(scheduleSelect + ' WHERE id=?', scheduleId);
            const prior = await this.db.getFirstAsync<{
                id: string;
            }>('SELECT id FROM movements WHERE schedule_id=? AND occurrence_date=?', scheduleId, expectedDate);
            if (prior)
                return;
            if (!s || !s.active || s.nextDate !== expectedDate || expectedDate > today)
                throw new UserInputError('Revisa la fecha prevista antes de confirmar el cobro.');
            const now = new Date().toISOString();
            const m: LedgerMovement = { id, idempotencyKey: `income:${scheduleId}:${expectedDate}`, kind: 'income', amountCents: s.amountCents, currency: 'USD', date: expectedDate, description: s.description, categoryId: s.categoryId, paymentMethod: s.paymentMethod, taxReview: false, useKind: 'unknown', grossCents: null, withholdingCents: null, createdAt: now, updatedAt: now, deletedAt: null, incomeType: 'recurring', scheduleId, occurrenceDate: expectedDate, version: 1 };
            validateMovement(m);
            await this.validateCategory(m);
            await this.insert(m);
            await this.db.runAsync('UPDATE income_schedules SET next_date=? WHERE id=?', nextOccurrence(s), scheduleId);
        });
    }
    async revisions(id: string) { return this.serialized(() => this.db.getAllAsync<{
        action: string;
        reason: string;
        recordedAt: string;
    }>('SELECT action,reason,recorded_at AS recordedAt FROM movement_revisions WHERE movement_id=? ORDER BY id DESC', id)); }
}
