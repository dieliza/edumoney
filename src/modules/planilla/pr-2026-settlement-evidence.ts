import type {TaxSnapshot} from '../tax/types';
export type SettlementEvidence2026={id:string;evidenceId:string;documentVersion:number;kind?:string};
/** A different attachment ID is not a different payment. This is evidence validation,
 * not financial posting or automatic credit eligibility. Unknown hashes are not identities.
 */
export function reviewSettlementEvidence2026(source:TaxSnapshot,rows:SettlementEvidence2026[],reservedCreditDocuments:string[]=[]){
 const pending:string[]=[],used=new Set<string>();
 const identities=(documentId:string)=>{
  const docs=source.documents.filter(d=>d.id===documentId&&!d.deletedAt);
  const keys=new Set<string>(['document:'+documentId]);
  if(docs.length!==1)return keys;
  const doc=docs[0];if(/^[a-f\d]{64}$/i.test(doc.sha256??''))keys.add('sha256:'+doc.sha256.toLowerCase());
  if(doc.movementId)keys.add('movement:'+doc.movementId);
  for(const statement of source.statements.filter(s=>s.documentId===documentId&&s.year===2026&&['received','corrected'].includes(s.status)&&!source.statements.some(n=>n.supersedesId===s.id&&['received','corrected'].includes(n.status)))){
   if(statement.documentVersion!==doc.version)pending.push('settlement-stale-evidence-statement');
   keys.add('statement:'+statement.id);
   for(const link of source.links.filter(l=>l.statementId===statement.id)){
    keys.add('movement:'+link.movementId);
    const movements=source.movements.filter(m=>m.id===link.movementId&&!m.deletedAt);
    if(movements.length!==1||movements[0].version!==link.movementVersion||!movements[0].date.startsWith('2026-'))pending.push('settlement-stale-evidence-movement');
   }
  }
  return keys;
 };
 for(const row of rows){
  const docs=source.documents.filter(d=>d.id===row.evidenceId&&!d.deletedAt);
  if(source.year!==2026||docs.length!==1||docs[0].version!==row.documentVersion||source.documents.some(d=>d.supersedesId===row.evidenceId&&!d.deletedAt)){pending.push('settlement-current-evidence');continue;}
  if(docs[0].movementId){const m=source.movements.filter(m=>m.id===docs[0].movementId&&!m.deletedAt);if(m.length!==1||(row.kind==='withholding'&&!m[0].date.startsWith('2026-')))pending.push('settlement-stale-evidence-movement');}
  for(const key of identities(row.evidenceId)){if(used.has(key))pending.push('settlement-underlying-evidence-reuse');used.add(key);}
 }
 // These documents already support personal deductions; a renamed copy cannot be
 // claimed again as a credit. Callers pass only credit rows for this second check.
 const reserved=new Set(reservedCreditDocuments.flatMap(id=>[...identities(id)]));
 if(rows.some(row=>[...identities(row.evidenceId)].some(key=>reserved.has(key))))pending.push('settlement-deduction-underlying-evidence-reuse');
 return [...new Set(pending)];
}
