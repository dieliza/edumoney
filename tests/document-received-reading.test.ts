import {expect,it} from 'vitest';
import {receivedReading} from '../src/modules/documents/ai/receivedReading';
import {blankReadingDetails} from '../src/modules/documents/ai/details';
const receipt=()=>({document_type:'receipt',currency:'USD',merchant:'FICTICIO',date:'2026-12-09',period_start:null,period_end:null,total_paid_cents:1500,gross_cents:null,net_cents:null,deductions:[],earnings:[],warnings:[]});
it('keeps validated printed invoice details intact without calculating or saving',()=>{const data={...receipt(),details:{...blankReadingDetails(),reference:'FICTICIO',due_date:'2026-12-15',items:[{description:'Servicio',quantity:'2',unit_cents:750,amount_cents:1500}]}};expect(receivedReading(data)).toBe(data);});
it('accepts unknown printed totals as null so review can ask the user',()=>{expect(receivedReading({...receipt(),total_paid_cents:null}).total_paid_cents).toBeNull();});
it.each([undefined,null,[],{},{...receipt(),deductions:undefined},{...receipt(),deductions:[null]},{...receipt(),warnings:[null]},{...receipt(),total_paid_cents:-1},{...receipt(),total_paid_cents:1.5},{...receipt(),date:'2026-02-30'},{...receipt(),currency:'EUR'},{...receipt(),details:{items:[]}}])('rejects malformed or unsafe readings with a recoverable message (%#)',data=>{expect(()=>receivedReading(data)).toThrow('Tus datos se conservan');});
