import {transactionFormColors} from '../../ui/transactionFormStyle';
import {useTheme} from '../../design/ThemeProvider';
export function useBudgetSheetColors(){return transactionFormColors(useTheme().name);}
export function BudgetPresentation(){return null;}
