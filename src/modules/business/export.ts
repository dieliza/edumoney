import {parseCsv} from '../banking/csv';
import {workbook} from '../banking/workbook';
import { download } from '../../web/files';
import type { businessExport } from './ledgerDomain';
export async function shareBusinessExport(report: ReturnType<typeof businessExport>, copies: { id: string; mime: string; base64: string }[], format: 'json' | 'csv' | 'xlsx' | 'pdf') {
  if(format==='xlsx'||format==='pdf'){const csv=parseCsv(report.csv,',',true),rows=[csv.headers,...csv.rows];if(format==='xlsx')download(workbook([{name:'Para el contable',rows}]),'EduMoney-Negocio-CPA.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');else{const{tablePDF}=await import('../banking/pdf');download(await tablePDF('EduMoney — expediente para revisión profesional (importes en centavos USD)',rows),'EduMoney-Negocio-CPA.pdf','application/pdf');}return;}
  download(format === 'json' ? JSON.stringify({ ...report, copies }, null, 2) : '\uFEFF' + report.csv, `EduMoney-Negocio-CPA.${format}`, format === 'json' ? 'application/json' : 'text/csv;charset=utf-8');
}
