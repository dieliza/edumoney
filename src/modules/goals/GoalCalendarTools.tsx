import {router} from 'expo-router';
import {ActionButton,Body} from '../../ui/components';
import {useState,useSyncExternalStore} from 'react';
import {getGoalReminderStatus,subscribeGoalReminders,requestGoalReminders} from './reminders';
import type {Goal} from './types';
export function GoalReminderStatus({title='Activar recordatorios de metas',configure=false}:{title?:string;configure?:boolean}={}){const status=useSyncExternalStore(subscribeGoalReminders,getGoalReminderStatus,getGoalReminderStatus),[busy,setBusy]=useState(false);return <><Body>{status.message}</Body>{configure&&!busy?<ActionButton title={title} secondary onPress={()=>{setBusy(true);void requestGoalReminders().finally(()=>setBusy(false));}}/>:null}{busy?<Body>Consultando permiso…</Body>:null}</>;}
export function GoalDateTools(_props:{goal:Goal}){return <ActionButton title="Ver calendario de aportaciones" secondary onPress={()=>router.push({pathname:'/bills',params:{view:'calendar'}})}/>;}
