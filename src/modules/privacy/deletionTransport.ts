import {deletionDueAt} from './retentionPolicy';
import {fetchJsonWithTimeout} from '../../core/http';
export type DeletionRequest={id:string;status:'pending'|'reviewing'|'erasing'|'server_erased';requestedAt:string;reviewedAt:string|null;dueAt?:string;receiptExpiresAt?:string|null};
export type OwnerDeletionRequest=DeletionRequest&{userId:string};
const endpoint='https://kvjrxcvxwoezajarvtgb.supabase.co/functions/v1/edumoney-account-deletion';
function parse(value:unknown):DeletionRequest|null{if(value===null)return null;const r=value as DeletionRequest;if(!r||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(r.id)||!['pending','reviewing','erasing','server_erased'].includes(r.status)||!Number.isFinite(Date.parse(r.requestedAt))||r.reviewedAt!==null&&!Number.isFinite(Date.parse(r.reviewedAt)))throw Error('No se pudo validar el estado de la solicitud.');return {id:r.id,status:r.status,requestedAt:r.requestedAt,reviewedAt:r.reviewedAt,...(r.dueAt?{dueAt:deletionDueAt(r.requestedAt)}:{}),...(r.receiptExpiresAt?{receiptExpiresAt:Number.isFinite(Date.parse(r.receiptExpiresAt))?new Date(r.receiptExpiresAt).toISOString():null}:{})};}
export type DeletionResult={request?:DeletionRequest|null;requests?:OwnerDeletionRequest[];page?:number;hasMore?:boolean};
export async function deletionTransport(headers:{Authorization:string},body?:object,query=''):Promise<DeletionResult>{
 const {response,data}=await fetchJsonWithTimeout(endpoint+query,{method:body?'POST':'GET',headers:{...headers,Origin:'https://edumoney-web.diegoluissantospabon.chatgpt.site','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store'},20000);
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('No se pudo validar la respuesta.');
 const value=data as {error?:string;request?:unknown;requests?:unknown[];hasMore?:boolean;page?:number};
 if(!response.ok)throw Error(value?.error==='protected_owner'?'La cuenta propietaria está protegida. Esta solicitud no puede eliminarla.':response.status===401?'Vuelve a iniciar sesión para verificar la cuenta.':response.status===403?'No tienes autorización para esta operación.':'No pudimos confirmar la solicitud. Consulta su estado antes de reintentar; no se ha confirmado ninguna eliminación.');
 if(Array.isArray(value.requests)){if(!Number.isInteger(value.page)||Number(value.page)<1||typeof value.hasMore!=='boolean')throw Error('Respuesta de administración no válida.');return {page:value.page,hasMore:value.hasMore,requests:value.requests.map(raw=>{const r=parse(raw);const userId=(raw as OwnerDeletionRequest).userId;if(!r||typeof userId!=='string'||!/^[a-f0-9-]{36}$/i.test(userId))throw Error('Respuesta de administración no válida.');return {...r,userId};})};}
 if(!('request' in value))throw Error('No se pudo verificar la solicitud.');return {request:parse(value.request)};
}
