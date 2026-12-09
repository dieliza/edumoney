import {UserInputError} from '../../../core/errors';
import {parseAmount} from '../../../core/money';
import {inputAmount} from '../../money/domain';
import type {PayableInvoice} from './domain';
export type InvoiceItemClass='services'|'goods'|'materials';
export type InvoiceItem={id:string;description:string;classification:InvoiceItemClass;amountCents:number};
export type InvoiceItemDraft={id:string;description:string;classification:InvoiceItemClass|'';amount:string};
export const invoiceItemLabels={services:'Servicios',goods:'Bienes',materials:'Materiales'} as const;
export const invoiceItemOptions=[['','Seleccionar clasificación'],['services','Servicios'],['goods','Bienes'],['materials','Materiales']] as const;
export function invoiceItemsTotal(items:InvoiceItem[]){if(!items.length||items.length>100)throw new UserInputError('Añade entre uno y100 artículos.');let servicesCents=0,goodsCents=0;const ids=new Set<string>();for(const item of items){if(!item.id||ids.has(item.id)||typeof item.description!=='string'||item.description.length>240||!['services','goods','materials'].includes(item.classification)||!Number.isSafeInteger(item.amountCents)||item.amountCents<=0)throw new UserInputError('Selecciona clasificación e importe positivo para cada artículo.');ids.add(item.id);if(item.classification==='services')servicesCents+=item.amountCents;else goodsCents+=item.amountCents;if(!Number.isSafeInteger(servicesCents+goodsCents))throw new UserInputError('El total está fuera del rango permitido.');}return {servicesCents,goodsCents,totalCents:servicesCents+goodsCents};}
export function readInvoiceItems(drafts:InvoiceItemDraft[]):InvoiceItem[]{const items=drafts.map(d=>({id:d.id,description:d.description.trim(),classification:d.classification as InvoiceItemClass,amountCents:parseAmount(d.amount)}));invoiceItemsTotal(items);return items;}
export function initialInvoiceItems(i:PayableInvoice|undefined,newId:()=>string):InvoiceItemDraft[]{if(i?.items)return i.items.map(item=>({...item,amount:inputAmount(item.amountCents)}));const items:InvoiceItemDraft[]=[];if(i?.servicesCents)items.push({id:newId(),description:'',classification:'services',amount:inputAmount(i.servicesCents)});if(i?.goodsCents)items.push({id:newId(),description:'',classification:'goods',amount:inputAmount(i.goodsCents)});return items.length?items:[{id:newId(),description:'',classification:'',amount:''}];}
