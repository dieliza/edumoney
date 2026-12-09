export type AccessPlan='free'|'personal'|'business';
export type NativeAccess={plan:AccessPlan;activePurchases:number;refundedPurchases:number;verifiedAt:number};
export type AccountContext={id:string;revision:number};
const invalid=()=>Error('No se pudo validar el acceso registrado. Tus datos financieros se conservan; vuelve a consultar.');
/** Read the existing account contract; never grant access from a local flag or checkout return. */
export function parseNativeAccess(value:unknown,now:number):NativeAccess{
 const v=value as {plan?:unknown;purchases?:unknown}|null;if(!v||!['free','personal','business'].includes(v.plan as string)||!Array.isArray(v.purchases)||v.purchases.length>1000)throw invalid();
 const ids=new Set<string>();let personal=false,business=false,active=0,refunded=0;
 for(const raw of v.purchases){const p=raw as {sessionId?:unknown;plan?:unknown;status?:unknown;amount?:unknown}|null;if(!p||typeof p.sessionId!=='string'||!/^cs_(?:test_|live_)?[A-Za-z0-9]+$/.test(p.sessionId)||ids.has(p.sessionId)||!['personal','business'].includes(p.plan as string)||!['paid','refunded'].includes(p.status as string)||!Number.isSafeInteger(p.amount)||Number(p.amount)<=0)throw invalid();ids.add(p.sessionId);if(p.status==='paid'){active++;if(p.plan==='business')business=true;else personal=true;}else refunded++;}
 const expected=business?'business':personal?'personal':'free';if(v.plan!==expected)throw invalid();return {plan:expected,activePurchases:active,refundedPurchases:refunded,verifiedAt:now};
}
export function createNativeAccessReader(port:{context:()=>AccountContext|undefined;authorization:()=>Promise<{Authorization:string}>;read:(headers:{Authorization:string})=>Promise<{response:Response;data:unknown}>;invalidate:()=>void;now?:()=>number}){
 let pending:{context:AccountContext;promise:Promise<NativeAccess>}|undefined;
 const same=(a:AccountContext,b:AccountContext|undefined)=>!!b&&a.id===b.id&&a.revision===b.revision;
 function assertCurrent(expected:AccountContext){if(!same(expected,port.context()))throw Error('La sesión cambió. Vuelve a consultar desde tu cuenta.');}
 return {load():Promise<NativeAccess>{const current=port.context();const context=current?{...current}:undefined;if(!context)return Promise.reject(Error('Inicia sesión para consultar el acceso de tu cuenta.'));if(pending&&same(context,pending.context))return pending.promise;
  const operation={context,promise:Promise.resolve({} as NativeAccess)};
  operation.promise=(async()=>{const headers=await port.authorization();assertCurrent(context);const result=await port.read(headers);assertCurrent(context);if(result.response.status===401||result.response.status===403){port.invalidate();throw Error('Vuelve a iniciar sesión para verificar el acceso de tu cuenta.');}if(!result.response.ok)throw Error('No pudimos consultar el acceso. Revisa la conexión y vuelve a intentarlo; tus registros se conservan.');return parseNativeAccess(result.data,(port.now??Date.now)());})().finally(()=>{if(pending===operation)pending=undefined;});pending=operation;return operation.promise;
 }};
}
