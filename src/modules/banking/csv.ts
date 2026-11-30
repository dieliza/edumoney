import {parseAmount,cents} from '../../core/money';
import {validDate} from '../money/domain';
import {UserInputError} from '../../core/errors';
export interface BankRow {line:number;date:string;description:string;signedCents:number;reference:string}
export interface Mapping {date:number;description:number;amount?:number;debit?:number;credit?:number;reference?:number;dateFormat:'iso'|'mdy'|'dmy'}
const fail=(s:string):never=>{throw new UserInputError(s);};
/** RFC4180 quotes/newlines; input stays local and is never evaluated as a spreadsheet formula. */
export function parseCsv(text:string,delimiter?:string,allowHeaderOnly=false){
 if(new TextEncoder().encode(text).length>2*1024*1024)fail('El CSV supera 2 MB. Divide el extracto.');
 text=text.replace(/^\uFEFF/,'');if(!delimiter){const counts:Record<string,number>={',':0,';':0,'\t':0};let inside=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='\"'){if(inside&&text[i+1]==='\"')i++;else inside=!inside;}else if(!inside){if(c==='\n'||c==='\r')break;if(c in counts)counts[c]++;}}delimiter=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];}
 if(![',',';','\t'].includes(delimiter))fail('Separador CSV no válido.');
 const rows:string[][]=[];let row:string[]=[],cell='',quoted=false,closed=false;
 const field=()=>{if(cell.length>2000)fail('Una celda supera 2,000 caracteres.');row.push(cell);cell='';closed=false;if(row.length>60)fail('El CSV tiene demasiadas columnas.');};
 const end=()=>{field();if(row.some(c=>c.trim()))rows.push(row);row=[];if(rows.length>5001)fail('Importa como máximo 5,000 filas por extracto.');};
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;}else if(c===delimiter)field();else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end();}else if(c==='"'){if(cell||closed)fail('Comillas CSV no válidas.');quoted=true;}else {if(closed)fail('Hay texto después de cerrar una celda entre comillas.');cell+=c;}}
 if(quoted)fail('El CSV termina con comillas abiertas.');if(cell||row.length||closed)end();if(rows.length<(allowHeaderOnly?1:2))fail('Se necesita una fila de títulos y al menos una transacción.');if(rows.some(r=>r.length!==rows[0].length))fail('Las filas no tienen el mismo número de columnas.');return{headers:rows[0],rows:rows.slice(1)};
}
function money(raw:string){let value=raw.trim(),negative=false;if(!value)return 0;if(/^\(.*\)$/.test(value)){negative=true;value=value.slice(1,-1).trim();}value=value.replace(/^\$\s*/,'');if(!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(value))fail('Usa cantidades USD con punto decimal; confirma el formato del banco.');const n=parseAmount(value.replace(/,/g,''));if(negative&&n<0)fail('Signo monetario ambiguo.');return cents(negative?-n:n);}
function bankDate(raw:string,format:Mapping['dateFormat']){let date=raw.trim();if(format!=='iso'){const m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(date);if(!m)fail('La fecha no coincide con el formato seleccionado.');date=`${m![3]}-${(format==='mdy'?m![1]:m![2]).padStart(2,'0')}-${(format==='mdy'?m![2]:m![1]).padStart(2,'0')}`;}if(!validDate(date))fail('Fecha bancaria no válida.');return date;}
export function mapRows(csv:ReturnType<typeof parseCsv>,mapping:Mapping):BankRow[]{
 if(!['iso','mdy','dmy'].includes(mapping.dateFormat))fail('Selecciona el formato de fecha.');
 const columns=[mapping.date,mapping.description,mapping.amount,mapping.debit,mapping.credit,mapping.reference].filter(v=>v!==undefined) as number[];
 if(!Number.isInteger(mapping.date)||!Number.isInteger(mapping.description)||columns.some(i=>!Number.isInteger(i)||i<0||i>=csv.headers.length)||new Set(columns).size!==columns.length||mapping.amount===undefined&&(mapping.debit===undefined||mapping.credit===undefined)||mapping.amount!==undefined&&(mapping.debit!==undefined||mapping.credit!==undefined))fail('Selecciona columnas distintas: importe con signo o débitos y créditos separados.');
 return csv.rows.map((r,i)=>{try{const amount=mapping.amount!==undefined?money(r[mapping.amount]):(()=>{const d=money(r[mapping.debit!]),c=money(r[mapping.credit!]);if(d<0||c<0||d&&c)fail('Débito y crédito deben ser positivos y solo uno puede tener importe.');return cents(c-d);})();if(!amount)fail('La cantidad debe ser distinta de cero.');const description=r[mapping.description].trim();if(!description||description.length>240)fail('La descripción debe tener entre 1 y 240 caracteres.');const reference=mapping.reference===undefined?'':r[mapping.reference].trim();if(reference.length>120)fail('La referencia supera 120 caracteres.');return{line:i+2,date:bankDate(r[mapping.date],mapping.dateFormat),description,signedCents:amount,reference};}catch(e){return fail(`Fila ${i+2}: ${e instanceof Error?e.message:'Datos inválidos.'}`);}});
}
