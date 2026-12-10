import {useEffect,useRef,useState} from 'react';
import {ActionButton,Body,Card} from './components';
import {restartApp} from './restart';
export function RestartAppControl(){const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),lock=useRef(false),mounted=useRef(false),operation=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(timer.current)clearTimeout(timer.current);};},[]);
 async function restart(){if(lock.current)return;lock.current=true;const ticket=++operation.current;setBusy(true);setMessage('');
  // Give the press feedback a paint before reloading the document/runtime.
  await new Promise(resolve=>setTimeout(resolve,100));if(!mounted.current)return;
  timer.current=setTimeout(()=>{if(mounted.current&&operation.current===ticket){operation.current++;lock.current=false;setBusy(false);setMessage('El reinicio está tardando. Si permaneces aquí, cierra EduMoney y vuelve a abrirla. Tus datos guardados se conservan.');}},5000);
  try{await restartApp();}catch(e){if(operation.current!==ticket)return;if(timer.current)clearTimeout(timer.current);lock.current=false;if(mounted.current){setBusy(false);setMessage(e instanceof Error?e.message:'No se pudo reiniciar. Cierra EduMoney y vuelve a abrirla.');}}
 }
 return <Card><Body style={{fontWeight:'700'}}>Reiniciar la aplicación</Body><Body>Vuelve a abrir EduMoney desde el inicio sin borrar tus datos guardados. Guarda cualquier cambio pendiente antes de reiniciar.</Body>{busy?<Body>Reiniciando EduMoney…</Body>:<ActionButton title="Reiniciar EduMoney" icon="refresh-outline" secondary onPress={()=>void restart()}/>} {message?<Body>{message}</Body>:null}</Card>;
}
