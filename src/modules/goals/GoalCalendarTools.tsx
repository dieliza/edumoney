import {download} from '../banking/io.native';
import {goalCalendarFile} from './calendar';
import {localToday} from '../money/domain';
import {router} from 'expo-router';
import {ActionButton,Body} from '../../ui/components';
import {useState,useSyncExternalStore} from 'react';
import {getGoalReminderStatus,subscribeGoalReminders,requestGoalReminders} from './reminders';
import type {Goal} from './types';
export function GoalReminderStatus({title='Activar recordatorios de metas',configure=false}:{title?:string;configure?:boolean}={}){const status=useSyncExternalStore(subscribeGoalReminders,getGoalReminderStatus,getGoalReminderStatus),[busy,setBusy]=useState(false);return <><Body>{status.message}</Body>{configure&&!busy?<ActionButton title={title} secondary onPress={()=>{setBusy(true);void requestGoalReminders().finally(()=>setBusy(false));}}/>:null}{busy?<Body>Consultando permiso…</Body>:null}</>;}
export function GoalDateTools({goal}:{goal:Goal}){const[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);async function share(){if(busy)return;setBusy(true);try{const file=goalCalendarFile(goal,localToday());if(!file.count){setNotice('No hay fechas futuras pendientes para copiar.');return;}await download(file.text,'EduMoney-aportaciones.ics','text/calendar');setNotice('Fechas preparadas con recordatorio a las 9:00. Abre el archivo y confirma guardarlo en tu calendario. Esa copia externa no se actualiza al cambiar la meta.');}catch(e){setNotice(e instanceof Error?e.message:'No se pudo compartir el calendario.');}finally{setBusy(false);}}return <><ActionButton title="Ver calendario de aportaciones" secondary onPress={()=>router.push({pathname:'/bills',params:{view:'calendar'}})}/>{!busy?<ActionButton title="Guardar fechas en mi calendario" secondary onPress={()=>void share()}/>:<Body>Preparando calendario…</Body>}{notice?<Body>{notice}</Body>:null}</>;}
