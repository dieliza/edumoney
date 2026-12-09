import type {ExpenseAnswers} from '../tax/expenseGuide';
import type {MoneyStore} from './store';
import type {IncomeSchedule,LedgerMovement} from './types';
import type {AccountScope} from './accountScope';
/** Account selection, never a category label, determines where a new transaction is posted. */
export async function saveAccountMovement(store:Pick<MoneyStore,'create'|'saveCommercial'>,m:LedgerMovement,account:AccountScope,holderId:string,allowDuplicate=false,schedule?:IncomeSchedule,expenseAnswers?:ExpenseAnswers){
 if(account==='business')return expenseAnswers?store.saveCommercial({...m,useKind:'business',taxReview:true},holderId,allowDuplicate,expenseAnswers):store.saveCommercial({...m,useKind:'business',taxReview:true},holderId,allowDuplicate);
 return expenseAnswers?store.create({...m,useKind:'personal',taxReview:false},allowDuplicate,schedule,expenseAnswers):store.create({...m,useKind:'personal',taxReview:false},allowDuplicate,schedule);
}
