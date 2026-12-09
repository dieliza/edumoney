import {nativeReaderAuthorization} from '../../native/accountSession';
import {fetchJsonWithTimeout,fetchWithTimeout} from '../../core/http';
import {readerEndpoint} from './readerEndpoint';
import type {ImageData,CaptureResult} from './types';
import {anthropicText} from './ai/types';
import {receivedReading} from './ai/receivedReading';
export type SharedReaderStatus={enabled:boolean;configured:boolean;model:string;dailyLimit?:number|null;owner?:boolean};
export async function sharedReaderStatus():Promise<SharedReaderStatus>{const r=await fetchWithTimeout(readerEndpoint('/api/receipt-service'),{cache:'no-store'},15000);if(!r.ok)throw Error('No se pudo consultar el lector de fotos. Reintenta cuando tengas conexión.');return r.json();}
export async function readSharedImage(image:ImageData):Promise<CaptureResult>{
 const authorization=await nativeReaderAuthorization();let result:{response:Response;data:unknown};
 try{result=await fetchJsonWithTimeout(readerEndpoint('/api/receipt-read'),{method:'POST',headers:{'Content-Type':'application/json','X-EduMoney-Reader':'shared',...authorization},body:JSON.stringify({image}),cache:'no-store'},100000);}
 catch{throw Error('No se pudo leer la foto. Tus datos escritos se conservan; puedes reintentar.');}
 const data=result.data as {message?:unknown;reading?:unknown}|null;
 if(!result.response.ok||!data?.reading)throw Error(typeof data?.message==='string'&&data.message.length<=500?data.message:'No se pudo validar la lectura. Revisa la foto o completa los datos manualmente.');
 const reading=receivedReading(data.reading),amount=reading.document_type==='receipt'?reading.total_paid_cents:reading.net_cents;
 return {image,text:anthropicText(reading),structured:reading,needsAmountReview:amount===null,warning:'Interpretado por Anthropic para EduMoney. Revisa los campos antes de guardar.'};
}
