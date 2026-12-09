import {lockNativeAccount} from '../native/accountSession';
export const canCloseSection=true;
/** Clear the in-memory account session and unmount protected screens; retain database and owner. */
export function closeSection(){lockNativeAccount();}
