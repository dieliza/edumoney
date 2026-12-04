export type PurchaseClient=(path:'restore'|'access',body?:object)=>Promise<{plan?:string}>;
/** A return URL is only a reference. Payment, ownership and access are verified by the server. */
export async function verifyPurchasedAccess(sessionId:string,request:PurchaseClient){
 if(!/^cs_(test_|live_)?[A-Za-z0-9]+$/.test(sessionId))throw Error('La referencia de compra no es válida.');
 await request('restore',{sessionId});
 const access=await request('access');
 if(!['free','personal','business'].includes(access.plan??''))throw Error('No pudimos confirmar el acceso adquirido.');
 return access.plan!;
}
export function withoutVerifiedSession(href:string,sessionId:string){
 const url=new URL(href);
 if(url.searchParams.get('session_id')===sessionId)url.searchParams.delete('session_id');
 return url.pathname+url.search+url.hash;
}
