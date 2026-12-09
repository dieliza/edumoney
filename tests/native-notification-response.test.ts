import {expect,it} from 'vitest';
import {billNotificationRoute,notificationResponseKey} from '../src/modules/bills/notificationResponse';
const response=(id='edumoney-bill:FICTICIO',date=1)=>({actionIdentifier:'default',notification:{date,request:{identifier:id,content:{data:{url:'https://malicious.test'}}}}});
it('opens only the existing bill screen and ignores arbitrary URLs in notification data',()=>{expect(billNotificationRoute(response(),'default')).toBe('/bills');});
it.each([null,{},response('foreign'),{...response(),actionIdentifier:'mark-paid'}])('ignores malformed, foreign or non-default actions (%#)',r=>{expect(billNotificationRoute(r,'default')).toBeNull();});
it('distinguishes repeated callbacks from a later notification for the same bill',()=>{expect(notificationResponseKey(response())).toBe(notificationResponseKey(response()));expect(notificationResponseKey(response('edumoney-bill:FICTICIO',2))).not.toBe(notificationResponseKey(response()));});
