import {useWellbeing} from './useWellbeing';
import {WellbeingView} from './WellbeingView';
export function WellbeingCell({canvas=false}:{canvas?:boolean}){const data=useWellbeing();return <WellbeingView canvas={canvas} hasCard={data.hasCard} creditGoal={data.creditGoal} result={data.result} hidden={data.hidden} choose={data.choose}/>;}
