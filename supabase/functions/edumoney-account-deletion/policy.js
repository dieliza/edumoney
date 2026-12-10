export const DELETION_DAYS=30;
export const RECEIPT_MONTHS=12;
export function deletionDueAt(requestedAt){const time=Date.parse(requestedAt);if(!Number.isFinite(time))throw Error('Invalid request date');return new Date(time+DELETION_DAYS*86400000).toISOString();}
export function receiptExpiresAt(completedAt){if(!completedAt)return null;const date=new Date(completedAt);if(!Number.isFinite(date.getTime()))throw Error('Invalid completion date');const year=date.getUTCFullYear()+1,month=date.getUTCMonth(),day=Math.min(date.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate());return new Date(Date.UTC(year,month,day,date.getUTCHours(),date.getUTCMinutes(),date.getUTCSeconds(),date.getUTCMilliseconds())).toISOString();}
