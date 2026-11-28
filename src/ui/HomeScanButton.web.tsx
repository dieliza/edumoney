import {useEffect,useRef,useState} from 'react';
import {router} from 'expo-router';
import {useDashboardDesign} from '../design/dashboard/preference';
import {captureImage} from '../modules/documents/capture';
import {getDocumentStore} from '../modules/documents/localStore';
import type {ReviewDraft} from '../modules/documents/ReviewForm';
import type {DocumentStore} from '../modules/documents/store';
import type {DocumentsSnapshot} from '../modules/documents/types';
import {Sheet,ErrorNotice} from '../modules/money/fields';
import {userMessage} from '../core/errors';
import {PhotoAnalysis} from './PhotoAnalysis';
import {ActionButton,Body} from './components';
import {NeonActionButton} from './NeonActionButton';
type Props={onLegacy():void;beforeOpen():void;saved():Promise<void>;disabled?:boolean};
type State={busy:boolean;review:ReviewDraft|null;context:{store:DocumentStore;data:DocumentsSnapshot;Review:typeof import('../modules/documents/ReviewForm').ReviewForm}|null;error:string;duplicate:string;revision:number};
const empty:State={busy:false,review:null,context:null,error:'',duplicate:'',revision:0};
/** Same capture engine, duplicate checks and review form, without navigating away from Home. */
export function HomeScanButton({onLegacy,beforeOpen,saved,disabled=false}:Props){
 const {design}=useDashboardDesign(),input=useRef<HTMLInputElement>(null),live=useRef(true),epoch=useRef(0),working=useRef(false);
 const [state,setState]=useState<State>(empty);
 // Request generation counter (not a DOM ref): invalidate the latest request on unmount.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 useEffect(()=>{live.current=true;return()=>{live.current=false;epoch.current++;};},[]);
 useEffect(()=>{if(design==='original'){epoch.current++;working.current=false;setState(empty);}},[design]);
 const openFile=()=>{if(input.current){input.current.value='';input.current.click();}};
 const close=()=>{epoch.current++;working.current=false;setState(previous=>({...empty,revision:previous.revision}));};
 async function read(source:'camera'|'library',file?:File){
  if(working.current)return;working.current=true;const request=++epoch.current,current=()=>live.current&&request===epoch.current;
  setState(previous=>({...previous,busy:true,error:'',duplicate:''}));
  try{
   const store=await getDocumentStore(),data=await store.snapshot();if(!current())return;
   const [result,{ReviewForm}]=await Promise.all([captureImage(source,file),import('../modules/documents/ReviewForm')]);if(!current()||!result)return;
   const duplicate=result.image?await store.findImageDuplicate(result.image):null;if(!current())return;
   if(duplicate){setState(previous=>({...previous,review:null,duplicate,context:null}));return;}
   setState(previous=>({...previous,context:{store,data,Review:ReviewForm},revision:previous.revision+1,review:{source,text:result.text,image:result.image,warning:result.warning,needsAmountReview:result.needsAmountReview,structured:result.structured}}));
  }catch(e){if(current())setState(previous=>({...previous,error:userMessage(e)}));}
  finally{if(current()){working.current=false;setState(previous=>({...previous,busy:false}));}}
 }
 const Review=state.context?.Review;
 const button=<NeonActionButton dense kind="scan" title={'Escanear\nrecibo'} testID="open-documents" disabled={design==='futuristic'&&(disabled||state.busy)} onPress={()=>{if(design==='original'){onLegacy();return;}beforeOpen();openFile();}}/>;
 if(design==='original')return button;
 return <>{button}<input ref={input} type="file" accept="image/*" tabIndex={-1} aria-hidden="true" data-testid="home-scan-input" style={{position:'absolute',width:1,height:1,opacity:0,overflow:'hidden',clipPath:'inset(50%)',pointerEvents:'none'}} onChange={event=>{const target=event.currentTarget,file=target.files?.[0];target.value='';if(file)void read('library',file);}}/>
 {state.review&&state.context&&Review?<Review key={state.revision} initial={state.review} data={state.context.data} store={state.context.store} processing={state.busy} analysisError={state.error} retake={(source,file)=>void read(source,file)} close={close} saved={async()=>{try{await saved();}catch{if(live.current)setState(previous=>({...previous,error:'El documento se guardó, pero no pudimos actualizar el resumen. Vuelve a abrir Mi dinero; no hace falta escanearlo otra vez.'}));}}} openExisting={id=>{close();router.push({pathname:'/documents',params:{documentId:id}});}}/>:null}
 {!state.review&&(state.busy||!!state.error||!!state.duplicate)?<Sheet title="Escanear documento" close={close}>
 {state.busy?<PhotoAnalysis/>:state.duplicate?<><Body>Este documento ya está guardado. No se añadió otro gasto ni ingreso.</Body><ActionButton title="Ver documento guardado" onPress={()=>{const id=state.duplicate;close();router.push({pathname:'/documents',params:{documentId:id}});}}/></>:<><ErrorNotice message={state.error}/><ActionButton title="Elegir otra foto" onPress={()=>openFile()}/></>}
 </Sheet>:null}</>;
}
