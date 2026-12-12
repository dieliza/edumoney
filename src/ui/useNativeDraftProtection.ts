import {useLayoutEffect} from 'react';
import {Platform} from 'react-native';
import {protectNativeDraft} from './nativeDraftRegistry';
export function useNativeDraftProtection(enabled=true){useLayoutEffect(()=>{if(enabled&&Platform.OS!=='web')return protectNativeDraft();},[enabled]);}
