import {useEffect} from 'react';
import {router,useRootNavigationState} from 'expo-router';
import * as Notifications from 'expo-notifications';
import {billNotificationRoute,notificationResponseKey} from '../modules/bills/notificationResponse';
const handled=new Set<string>();
export function NotificationResponseHost(){const navigation=useRootNavigationState();useEffect(()=>{if(!navigation?.key)return;
 function receive(response:Notifications.NotificationResponse|null){if(!response)return;const route=billNotificationRoute(response,Notifications.DEFAULT_ACTION_IDENTIFIER),key=notificationResponseKey(response);if(!route||handled.has(key))return;
  try{router.push(route);handled.add(key);if(handled.size>64)handled.delete(handled.values().next().value!);Notifications.clearLastNotificationResponse();}catch{/* Keep the system response available for the next ready navigation mount. */}}
 let subscription:ReturnType<typeof Notifications.addNotificationResponseReceivedListener>|undefined;try{subscription=Notifications.addNotificationResponseReceivedListener(receive);receive(Notifications.getLastNotificationResponse());}catch{/* Missing OS response support must not prevent access to financial screens. */}return()=>subscription?.remove();
 },[navigation?.key]);return null;}
