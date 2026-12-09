import {ActionButton,Body} from '../../ui/components';
import {lockNativeAccount} from '../../native/accountSession';
export function SecuritySettings(){return <><Body>El acceso se verifica por cuenta. Cerrar sesión elimina los tokens de la memoria, conserva los datos cifrados y solicita acceso de nuevo. Para recuperar o cambiar tu contraseña utiliza el enlace de recuperación desde la pantalla de entrada.</Body><ActionButton title="Cerrar sesión" secondary onPress={lockNativeAccount}/></>;}
