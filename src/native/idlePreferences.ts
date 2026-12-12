import AsyncStorage from '@react-native-async-storage/async-storage';
const key='edumoney.native-idle-minutes.v1';let minutes=15,lastActivity=Date.now();
export const nativeIdleMinutes=()=>minutes;
export const touchNativeActivity=()=>{lastActivity=Date.now();};
export const nativeIdleExpired=(now=Date.now())=>minutes>0&&now-lastActivity>=minutes*60000;
export async function loadNativeIdleMinutes(){try{const raw=await AsyncStorage.getItem(key);minutes=raw!==null&&['0','5','15'].includes(raw)?Number(raw):15;}catch{minutes=15;}return minutes;}
export async function setNativeIdleMinutes(value:number){if(![0,5,15].includes(value))throw Error('Selecciona un tiempo de bloqueo válido.');await AsyncStorage.setItem(key,String(value));minutes=value;touchNativeActivity();}
