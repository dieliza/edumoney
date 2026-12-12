import {AppState} from 'react-native';
import {nativeDraftsOpen} from './nativeDraftRegistry';
export const canSyncForeground=()=>AppState.currentState==='active';
export const canReceiveSync=()=>canSyncForeground()&&!nativeDraftsOpen();
