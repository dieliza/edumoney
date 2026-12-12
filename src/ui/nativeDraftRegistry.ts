/** A receiving snapshot must never unmount an editable native surface. */
const surfaces=new Set<symbol>();
export function protectNativeDraft(){const key=Symbol('native editable surface');surfaces.add(key);let released=false;return()=>{if(!released){released=true;surfaces.delete(key);}};}
export const nativeDraftsOpen=()=>surfaces.size>0;
