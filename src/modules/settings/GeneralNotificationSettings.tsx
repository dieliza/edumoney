import {useEffect,useRef,useState} from 'react';
import {ActionButton,Body,Card,SectionHeading} from '../../ui/components';
import {ErrorNotice} from '../money/fields';
import {inboxPreferences} from '../notifications/service';
import {notifyInboxChanged} from '../notifications/events';
import {GoalReminderStatus} from '../goals/GoalCalendarTools';
import {userMessage} from '../../core/errors';
export function GeneralNotificationSettings(){const [enabled,setEnabled]=useState<boolean|null>(null),[error,setError]=useState('');const lock=useRef(false);useEffect(()=>{let active=true;void inboxPreferences().then(p=>p.read()).then(p=>{if(active)setEnabled(p.enabled);}).catch(e=>{if(active)setError(userMessage(e));});return()=>{active=false;};},[]);async function toggle(){if(lock.current||enabled===null)return;lock.current=true;try{const p=await inboxPreferences(),saved=await p.update(old=>({...old,enabled:!enabled}));setEnabled(saved.enabled);notifyInboxChanged();setError('');}catch(e){setError(userMessage(e));}finally{lock.current=false;}}return <><SectionHeading title="Bandeja interna"/><Card><Body>Conserva avisos y marcas de lectura. Esta preferencia no cambia tus registros ni el permiso del sistema.</Body>{enabled!==null?<ActionButton title={enabled?'Desactivar bandeja interna':'Activar bandeja interna'} secondary onPress={()=>void toggle()}/>:null}<ErrorNotice message={error}/></Card><SectionHeading title="Recordatorios de metas"/><Card><GoalReminderStatus configure/></Card></>;}
