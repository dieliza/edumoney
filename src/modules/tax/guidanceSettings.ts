import AsyncStorage from '@react-native-async-storage/async-storage';
import {UserInputError} from '../../core/errors';
export type GuidanceConfiguration={jurisdiction:string;note:string;reference:string;version:number};
export type GuidanceSettings=GuidanceConfiguration&{enabled:boolean};
export const defaultGuidanceSettings=():GuidanceSettings=>({enabled:true,jurisdiction:'PR',note:'',reference:'',version:1});
const key='edumoney:expense-guidance:settings:v1';
export function validateGuidanceConfiguration(c:GuidanceConfiguration){if(!c||typeof c.jurisdiction!=='string'||!c.jurisdiction.trim()||c.jurisdiction.length>80||typeof c.note!=='string'||c.note.length>2000||typeof c.reference!=='string'||c.reference.length>1000||!Number.isSafeInteger(c.version)||c.version<1)throw new UserInputError('Revisa la configuración de orientación.');}
export async function readGuidanceSettings():Promise<GuidanceSettings>{const raw=await AsyncStorage.getItem(key);if(raw===null)return defaultGuidanceSettings();const value=JSON.parse(raw) as GuidanceSettings;validateGuidanceConfiguration(value);if(typeof value.enabled!=='boolean')throw new UserInputError('No se pudo leer la preferencia de orientación.');return value;}
export async function saveGuidanceSettings(value:GuidanceSettings){validateGuidanceConfiguration(value);if(typeof value.enabled!=='boolean')throw new UserInputError('Confirma si deseas orientación.');const saved={...value,version:Date.now()};await AsyncStorage.setItem(key,JSON.stringify(saved));return saved;}
