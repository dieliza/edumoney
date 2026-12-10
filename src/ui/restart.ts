import {reloadAppAsync} from 'expo';
/** Reload the native JS runtime, not merely its navigation stack. No storage is cleared. */
export async function restartApp(){
 if(typeof globalThis.expo?.reloadAppAsync!=='function')throw Error('Esta instalación no permite reiniciar desde el botón. Cierra EduMoney y vuelve a abrirla. Tus datos guardados se conservan.');
 await reloadAppAsync('EduMoney: reinicio solicitado por el usuario');
}
