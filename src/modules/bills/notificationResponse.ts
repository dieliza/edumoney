/** Never use an arbitrary URL from notification data as an in-app route. */
export function billNotificationRoute(value:unknown,defaultAction:string):'/bills'|null{
 const r=value as {actionIdentifier?:unknown;notification?:{request?:{identifier?:unknown}}}|null;
 return r?.actionIdentifier===defaultAction&&typeof r.notification?.request?.identifier==='string'&&r.notification.request.identifier.startsWith('edumoney-bill:')?'/bills':null;
}
export function notificationResponseKey(value:unknown){const r=value as {actionIdentifier?:unknown;notification?:{date?:unknown;request?:{identifier?:unknown}}};return JSON.stringify([r?.notification?.request?.identifier,r?.notification?.date,r?.actionIdentifier]);}
