import {File,Directory,Paths} from 'expo-file-system';
import * as Picker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import {newId} from '../../core/id';
import {UserInputError} from '../../core/errors';
/** Read only the picker-owned cache copy; never delete the user's original CSV. */
export async function pickFile(_accept:string){
 const result=await Picker.getDocumentAsync({type:['text/csv','text/comma-separated-values','text/plain','application/vnd.ms-excel','application/octet-stream'],copyToCacheDirectory:true,multiple:false});
 if(result.canceled)return null;
 const selected=new File(result.assets[0].uri);
 // A picker may return an original provider URI. Only remove our own staging file.
 const folder=new Directory(Paths.cache,'edumoney-bank-import-'+newId());folder.create({idempotent:true,intermediates:true});
 const owned=new File(folder,'extracto.csv');
 try{if(!selected.exists||selected.size>2*1024*1024)throw new UserInputError('El CSV supera 2 MB o no está disponible.');selected.copy(owned);const text=await owned.text();return {size:new TextEncoder().encode(text).length,text:async()=>text};}
 finally{if(folder.exists)folder.delete();}
}
export async function download(data:string|Uint8Array,name:string,mime:string){
 if(!/^[a-zA-Z0-9._-]+$/.test(name))throw new UserInputError('Nombre de informe no válido.');
 if(!await Sharing.isAvailableAsync())throw new UserInputError('No hay diálogo de compartir disponible.');
 const folder=new Directory(Paths.cache,'edumoney-bank-export-'+newId());folder.create({idempotent:true,intermediates:true});const file=new File(folder,name);
 try{file.write(data);await Sharing.shareAsync(file.uri,{mimeType:mime,UTI:mime==='application/pdf'?'com.adobe.pdf':mime==='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'?'org.openxmlformats.spreadsheetml.sheet':undefined,dialogTitle:'Guardar informe de EduMoney'});}
 finally{if(folder.exists)folder.delete();}
}
