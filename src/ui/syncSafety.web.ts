/** Pause incoming snapshots while any editable surface is open; no draft is discarded. */
export function canSyncForeground(){return typeof document!=='undefined'&&!document.hidden&&navigator.onLine!==false;}
export function canReceiveSync(){if(!canSyncForeground())return false;
 const candidates=document.querySelectorAll('[role="dialog"],[aria-modal="true"],input:not([type="hidden"]):not([type="file"]):not([type="search"]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled),select:not(:disabled),[contenteditable="true"],[data-testid="home-voice-button"][aria-selected="true"]');
 for(const node of candidates){const el=node as HTMLElement;if(el.closest('[aria-hidden="true"]'))continue;if(el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')return false;}
 return true;
}
