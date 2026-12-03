import type {TaxSnapshot} from '../tax/types';
import type {ConfirmedMoney} from './pr-core-candidate';
import {money,safe} from './pr-2026-exact';
export type SalaryBasisReview2026={year:number;completeSalarySourcesReviewed:boolean;
 groups:{id:string;taxpayerId:string;statementId:string;statementVersion:number;documentId:string;documentVersion:number;
  ledgerBasis:'already-taxable'|'payroll-gross';statementGrossBasis:'taxable-box11'|'payroll-gross';
  taxYearBox11AndPayrollExclusionsReviewed:boolean;excludedPayrollNotDeductedAgainReviewed:boolean;
  box11TaxableSalary:ConfirmedMoney;payrollExclusions:ConfirmedMoney;
  movements:{movementId:string;movementVersion:number;taxableSalary:ConfirmedMoney}[];
 }[];
};
/** Tax-only view of transcribed Box 11 and current paystubs. Original financial
 * gross, net, withholdings, documents and versions are never changed or posted.
 * This does not invent an exclusion or apportion an annual total across paychecks.
 */
export function reconcileSalaryBasis2026(source:TaxSnapshot,f:SalaryBasisReview2026){
 const pending:string[]=[],groups=new Set<string>(),statements=new Set<string>(),documents=new Set<string>(),used=new Set<string>();
 const values=new Map<string,number>(),statementValues=new Map<string,number>();
 if(source.year!==2026||f.year!==2026||!f.completeSalarySourcesReviewed)pending.push('salary-basis-completeness');
 for(const g of f.groups){
  const s=source.statements.filter(s=>s.id===g.statementId&&s.year===2026&&['received','corrected'].includes(s.status));
  const d=source.documents.filter(d=>d.id===g.documentId&&!d.deletedAt);
  if(!g.id.trim()||!g.taxpayerId.trim()||groups.has(g.id)||statements.has(g.statementId)||documents.has(g.documentId)||!g.movements.length||!g.taxYearBox11AndPayrollExclusionsReviewed||!g.excludedPayrollNotDeductedAgainReviewed||!g.box11TaxableSalary.verified||!g.payrollExclusions.verified||!['already-taxable','payroll-gross'].includes(g.ledgerBasis)||!['taxable-box11','payroll-gross'].includes(g.statementGrossBasis)){pending.push('salary-basis-reviewed-identities');continue;}
  groups.add(g.id);statements.add(g.statementId);documents.add(g.documentId);
  if(s.length!==1||s[0].version!==g.statementVersion||s[0].formType!=='499R-2/W-2PR'||s[0].documentId!==g.documentId||s[0].documentVersion!==g.documentVersion||d.length!==1||d[0].version!==g.documentVersion||source.statements.some(n=>n.supersedesId===g.statementId&&n.year===2026&&['received','corrected'].includes(n.status))||source.documents.some(n=>n.supersedesId===g.documentId&&!n.deletedAt)){pending.push('salary-basis-current-certificate');continue;}
  const linked=source.links.filter(l=>l.statementId===g.statementId),rowIds=new Set<string>();
  let gross=0n,taxable=0n,withheld=0n;
  for(const row of g.movements){
   const found=source.movements.filter(m=>m.id===row.movementId&&!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-')),m=found[0];
   const reviews=source.entries.filter(e=>e.movementId===row.movementId&&e.year===2026&&e.sourceVersion===row.movementVersion&&['received','corrected'].includes(e.status));
   if(used.has(row.movementId)||found.length!==1||m.version!==row.movementVersion||m.grossCents===null||m.withholdingCents===null||!row.taxableSalary.verified||reviews.length!==1||reviews[0].classification!=='salary'||linked.filter(l=>l.movementId===row.movementId&&l.movementVersion===row.movementVersion).length!==1||source.links.filter(l=>l.movementId===row.movementId&&source.statements.some(s=>s.id===l.statementId&&s.year===2026&&['received','corrected'].includes(s.status)&&!source.statements.some(n=>n.supersedesId===s.id&&['received','corrected'].includes(n.status)))).length!==1){pending.push('salary-basis-current-paystub');continue;}
   used.add(row.movementId);rowIds.add(row.movementId);
   const actual=money(row.taxableSalary.cents),recorded=money(m.grossCents);
   if(actual>recorded||(g.ledgerBasis==='already-taxable'&&actual!==recorded))pending.push('salary-basis-paystub-reconciliation');
   values.set(m.id,safe(actual));gross+=recorded;taxable+=actual;withheld+=money(m.withholdingCents);
  }
  const reported=money(g.box11TaxableSalary.cents),excluded=money(g.payrollExclusions.cents);
  if(linked.length!==rowIds.size||linked.some(l=>!rowIds.has(l.movementId))||taxable!==reported||s[0].withheldCents===null||money(s[0].withheldCents)!==withheld||s[0].grossCents===null||money(s[0].grossCents)!==(g.statementGrossBasis==='taxable-box11'?reported:gross))pending.push('salary-basis-certificate-reconciliation');
  if(g.ledgerBasis==='already-taxable'?excluded!==0n||gross!==reported:gross!==reported+excluded)pending.push('salary-basis-exclusion-reconciliation');
  if(d[0].movementId&&!rowIds.has(d[0].movementId))pending.push('salary-basis-certificate-link');
  statementValues.set(g.statementId,safe(reported));
 }
 const salaries=source.movements.filter(m=>!m.deletedAt&&m.kind==='income'&&m.date.startsWith('2026-')&&source.entries.some(e=>e.movementId===m.id&&e.year===2026&&e.sourceVersion===m.version&&['received','corrected'].includes(e.status)&&e.classification==='salary'));
 if(salaries.some(m=>!used.has(m.id)))pending.push('salary-basis-incomplete-salaries');
 const all=[...new Set(pending)];
 return {pending:all,source:all.length?null:{...source,movements:source.movements.map(m=>values.has(m.id)?{...m,grossCents:values.get(m.id)! as typeof m.grossCents}:m),statements:source.statements.map(s=>statementValues.has(s.id)?{...s,grossCents:statementValues.get(s.id)!}:s)},excludedPayrollDeductionCents:0};
}
