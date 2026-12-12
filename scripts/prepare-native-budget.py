# Run explicitly after an authorized Web budget change. Preserve shared store/domain logic.
from pathlib import Path
import re
root=Path('src/modules/budget');names=['MonthlyBudgetCenter','AnnualExpenses','BudgetControls','BudgetDetails','BudgetHistory','CategoryEditor','ContributionFields','RecommendationEditor']
tags='div span p strong label input select option button section details summary h3 ul li dl dt dd progress'.split()
for name in names:
 s=(root/(name+'.web.tsx')).read_text().replace('.web\'','\'')
 for t in tags:s=re.sub(r'<(/?)'+t+r'(?=[\s/>])',r'<\1B.'+t,s)
 s="import {NativeBudget as B} from './NativeBudgetElements';\n"+s
 if name=='MonthlyBudgetCenter':
  s="import {AppState} from 'react-native';\n"+s
  a=s.index("window.addEventListener('focus',refresh);");b=s.index('},[store,month,scope]);',a)
  s=s[:a]+"const focus=AppState.addEventListener('change',state=>{if(state==='active')refresh();});return()=>{alive=false;clearTimeout(timer);unsubscribe();focus.remove();};"+s[b:]
 (root/(name+'.tsx')).write_text(s)
(root/'BudgetPresentation.tsx').write_text("import {transactionFormColors} from '../../ui/transactionFormStyle';\nimport {useTheme} from '../../design/ThemeProvider';\nexport function useBudgetSheetColors(){return transactionFormColors(useTheme().name);}\nexport function BudgetPresentation(){return null;}\n")
