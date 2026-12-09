import {fetchJsonWithTimeout} from '../../core/http';
import {ACCOUNT_ORIGIN} from '../../native/accountClient';
import {nativeAccountAuthorization,nativeAccountContext,lockNativeAccount} from '../../native/accountSession';
import {createNativeAccessReader} from './nativeAccessCore';
export type {NativeAccess,AccessPlan} from './nativeAccessCore';
const reader=createNativeAccessReader({context:nativeAccountContext,authorization:nativeAccountAuthorization,invalidate:lockNativeAccount,read:headers=>fetchJsonWithTimeout(ACCOUNT_ORIGIN+'/api/commerce/access',{method:'GET',headers:{...headers,Origin:ACCOUNT_ORIGIN},cache:'no-store'},15000)});
/** No checkout, restore mutation, store receipt upload, local entitlement or financial write. */
export const readNativeAccountAccess=()=>reader.load();
