import {NeonActionButton} from './NeonActionButton';
/** Native navigation is unchanged; the direct browser picker is implemented in .web. */
export function HomeScanButton({onLegacy}:{onLegacy():void;beforeOpen():void;saved():Promise<void>;disabled?:boolean}){return <NeonActionButton dense kind="scan" title={'Escanear\nrecibo'} testID="open-documents" disabled={false} onPress={onLegacy}/>;}
