import {parseCsv} from '../banking/csv';
import {workbook} from '../banking/workbook';
import { download } from '../../web/files';
import type { buildExport } from './domain';
export async function shareTaxExport(report: ReturnType<typeof buildExport>, copies: { id: string; mime: string; base64: string }[], format: 'json' | 'csv' | 'xlsx' | 'pdf') {
  if(format==='xlsx'||format==='pdf'){const csv=parseCsv(report.csv,',',true),rows=[csv.headers,...csv.rows];if(format==='xlsx')download(workbook([{name:'Para el contable',rows}]),'EduMoney-Para-mi-contable.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');else{const{tablePDF}=await import('../banking/pdf');download(await tablePDF('EduMoney — expediente para revisión profesional (importes en centavos USD)',rows),'EduMoney-Para-mi-contable.pdf','application/pdf');}return;}
  download(format === 'json' ? JSON.stringify({ ...report, copies }, null, 2) : '\uFEFF' + report.csv, `EduMoney-Para-mi-contable.${format}`, format === 'json' ? 'application/json' : 'text/csv;charset=utf-8');
}
