import {AppState} from 'react-native';
export const canSyncForeground=()=>AppState.currentState==='active';
/** Native snapshots stay explicit until native modal/draft tracking is available.
 * The published Web/PWA build uses syncSafety.web.ts to guard all editable surfaces. */
export const canReceiveSync=()=>false;
