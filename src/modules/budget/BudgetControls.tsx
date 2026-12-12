import {NativeBudget as B} from './NativeBudgetElements';
import {useBudgetSheetColors} from './BudgetPresentation';
import {type ReactNode,type CSSProperties} from 'react';
import {useTheme} from '../../design/ThemeProvider';
import {parseAmount} from '../../core/money';
import {moneyKeystroke,moneyDisplay} from '../../ui/moneyInput';
import {inputAmount} from '../money/domain';
export const amountValue=inputAmount;
export function DollarField({value,onChange,label,disabled=false}:{value:number;onChange(n:number):void;label:string;disabled?:boolean}){
 const {colors}=useTheme();
 return <B.span style={{display:'flex',alignItems:'center',gap:5,minWidth:0}}><B.span aria-hidden="true">$</B.span><B.input aria-label={label} type="text" inputMode="decimal" disabled={disabled} value={moneyDisplay(amountValue(value))} onChange={e=>{
  if(disabled||e.target.value.replace(/\D/g,'').length>15)return;
  try{const n=parseAmount(moneyKeystroke(e.target.value)||'0');if(n>=0)onChange(n);}catch{/* Preserve the last valid amount, like the existing financial controls. */}
 }} style={{boxSizing:'border-box',width:'100%',minWidth:0,minHeight:44,border:`1px solid ${colors.line}`,borderRadius:10,padding:'8px 10px',font:'inherit',fontWeight:650,background:colors.surfaceAlt,color:colors.text,textAlign:'right'}}/></B.span>;
}
export function MiniButton({children,onClick,disabled=false,danger=false,sheet=false,style={}}:{children:ReactNode;onClick():void;disabled?:boolean;danger?:boolean;sheet?:boolean;style?:CSSProperties}){const{colors}=useTheme();const sheetColors=useBudgetSheetColors();const lightText=/^#[0-9a-f]{6}$/i.test(colors.text)&&parseInt(colors.text.slice(1,3),16)+parseInt(colors.text.slice(3,5),16)+parseInt(colors.text.slice(5,7),16)>420;const link=sheet?(danger?sheetColors.error:sheetColors.link):(danger?(lightText?'#FF8299':'#AA2444'):(lightText?'#91C8FF':'#176191'));return <B.button data-edu-budget-link="true" type="button" disabled={disabled} onClick={onClick} style={{'--edu-budget-link':link,'--edu-budget-link-bg':style.background??'transparent',border:0,background:'transparent',color:link,minHeight:40,padding:'6px 8px',font:'inherit',fontSize:14,fontWeight:700,cursor:'pointer',opacity:disabled ? .55 : 1,...style} as CSSProperties}>{children}</B.button>;}
export function BudgetPanel({title,children,open=false,summary}:{title:string;children:ReactNode;open?:boolean;summary?:ReactNode}){const{colors}=useTheme();return <B.details open={open||undefined} style={{border:`1px solid ${colors.line}`,borderRadius:14,padding:14,background:colors.surface,color:colors.text}}><B.summary style={{cursor:'pointer',minHeight:36,fontSize:17,fontWeight:750}}>{title}{summary?<B.span style={{display:'inline-block',marginLeft:12,fontSize:14,fontWeight:500}}>{summary}</B.span>:null}</B.summary><B.div style={{paddingTop:12,display:'grid',gap:12}}>{children}</B.div></B.details>;}
export function BudgetCard({children,style={}}:{children:ReactNode;style?:CSSProperties}){const{colors}=useTheme();return <B.section style={{background:colors.surface,color:colors.text,border:`1px solid ${colors.line}`,borderRadius:16,padding:16,minWidth:0,...style}}>{children}</B.section>;}
