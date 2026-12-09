import {onDataCommitted} from '../../storage/changeEvents';
import {createReminderRefresh} from './reminderRefresh';
import { useEffect, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import { refreshBills } from './runtime';
export function BillsLifecycle({children}:PropsWithChildren){
 useEffect(()=>{
  // No permission prompts: refresh only committed records, and retry while foregrounded.
  const controller=createReminderRefresh(refreshBills,()=>AppState.currentState==='active');controller.request(0);
  const off=onDataCommitted(()=>controller.request());
  const subscription=AppState.addEventListener('change',state=>{if(state==='active')controller.request(0);});
  return ()=>{off();subscription.remove();controller.stop();};
 },[]);
 return children;
}
