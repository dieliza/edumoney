import IRAScreen from '../ira/IRAScreen';
import {useLocalSearchParams} from 'expo-router';
import {Body,Screen} from '../../ui/components';
import {useAccountScope,type AccountScope} from '../money/accountScope';
import {cashFundId,fundLabels,type FundKind} from './types';
import MonthlyBudgetCenter from '../budget/MonthlyBudgetCenter';
import {FundTransfers} from './FundTransfers';
export default function FundsScreen(){
 const params=useLocalSearchParams<{scope?:string;kind?:string;mode?:string;fundId?:string;transferId?:string}>(),activeScope=useAccountScope(),scope:AccountScope=params.scope==='business'?'business':params.scope==='personal'?'personal':activeScope;
 const cash=params.kind==='cash';
 const kind:FundKind|undefined=params.kind==='savings'||params.kind==='emergency'||params.kind==='budget'?params.kind:undefined;
 if(params.kind==='ira'&&scope==='personal')return <IRAScreen/>;
 return <Screen title={cash?'Efectivo':kind?fundLabels[kind]:'Transferencias'} demo={false} subtitle={scope==='personal'?'Cuenta personal':'Cuenta comercial'}>
 {cash?<Body canvas>Dinero que tienes en efectivo. Regístralo mediante una transferencia desde Balance disponible; no crea otro ingreso ni cambia el total de fondos. Para devolverlo, selecciona Efectivo como origen.</Body>:null}
 {kind==='budget'&&params.mode!=='transfer'&&!params.transferId?<MonthlyBudgetCenter key={scope} scope={scope}/>:<FundTransfers key={scope+':'+(kind??params.fundId??'all')} scope={scope} kind={kind} fundId={cash?cashFundId(scope):params.fundId} allowTransfer openTransfer={params.mode==='transfer'} transferId={params.transferId}/>}
 </Screen>;
}
