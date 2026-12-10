/** Start a fresh document at the app entry; preserve stored records, keys and preferences. */
export function restartApp(){
 const entry=new URL('/',window.location.href);
 if(window.location.pathname==='/'&&!window.location.search&&!window.location.hash)window.location.reload();
 else window.location.replace(entry.href);
}
