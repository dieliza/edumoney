import {useEffect,useSyncExternalStore} from 'react';
import {AppState,Pressable,Text,View} from 'react-native';
import {router} from 'expo-router';
import {onDataCommitted} from '../storage/changeEvents';
import {syncSettings,synchronize} from '../web/sync';
import {AutoSyncController} from '../web/autoSyncController';
import {autoSyncSnapshot,subscribeAutoSync,updateAutoSync} from '../web/autoSyncStatus';
import {canSyncForeground,canReceiveSync} from './syncSafety';
import {attachSyncExit} from './syncExit';
export function AutoSyncHost(){const status=useSyncExternalStore(subscribeAutoSync,autoSyncSnapshot,autoSyncSnapshot);
 useEffect(()=>{let live=true;const controller=new AutoSyncController(async()=>{const settings=await syncSettings();return !!settings&&settings.automatic!==false;},()=>synchronize({automatic:true,canReceive:()=>live&&canReceiveSync()}),updateAutoSync);controller.schedule(500);const off=onDataCommitted(()=>controller.schedule());const sub=AppState.addEventListener('change',state=>{if(state==='active')controller.schedule(100);else void controller.flush();});const detach=attachSyncExit(()=>void controller.flush(),()=>controller.schedule(100));const retry=setInterval(()=>{if(canSyncForeground())controller.schedule(0);},15000);return()=>{live=false;off();sub.remove();detach();clearInterval(retry);controller.stop();};},[]);
 if(!['error','conflict'].includes(status.state))return null;
 return <View accessibilityLiveRegion="polite" style={{paddingVertical:8,paddingHorizontal:14,backgroundColor:'#FFF0C8'}}><Pressable accessibilityRole="button" accessibilityLabel="Revisar respaldo y sincronización" onPress={()=>router.push('/sync')} style={{minHeight:44,justifyContent:'center'}}><Text style={{fontSize:13,color:'#503900'}}>{status.message}</Text></Pressable></View>;
}
