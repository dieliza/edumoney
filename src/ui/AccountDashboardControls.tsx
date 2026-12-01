import {Pressable,View,useWindowDimensions} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import Svg,{Path,Rect} from 'react-native-svg';
import {router} from 'expo-router';
import {useTheme} from '../design/ThemeProvider';
import {Body} from './components';
export type DashboardAccount='personal'|'commercial';
export function AccountDashboardControls({account,month,onAccountChange}:{account:DashboardAccount;month:string;onAccountChange?(account:DashboardAccount):void}){
 const {name}=useTheme(),{width}=useWindowDimensions(),dark=name==='dark';
 const selectedEdge=dark?'#AAFFF2':'#006F72',edge=dark?'#3AD3D0':'#299A9D',statsInk=dark?'#FFFFFF':'#104A50';
 return <View testID="home-account-controls" accessibilityLabel="Cuenta del dashboard y sus estadísticas" style={{width:'100%',flexDirection:'row',alignItems:'stretch',gap:10}}>
 {([['personal','Personal','personales'],['commercial','Comercial','comerciales']] as const).map(([value,title,adjective])=>{
  const selected=account===value,gradient=selected?['#087D32','#005522'] as const:dark?['#075744','#064538'] as const:['#0B6E35','#07552D'] as const;
  return <View key={value} testID={`home-account-group-${value}`} style={{flex:1,minWidth:0,flexDirection:'row',overflow:'hidden',borderRadius:999,borderWidth:selected?2.5:1.5,borderColor:selected?selectedEdge:edge,backgroundColor:dark?'#12282E':'#E4EFF0',boxShadow:selected?(dark?'0 0 12px #32EAC942':'0 3px 10px #12534B40'):'none'}}>
   <Pressable testID={`home-account-${value}`} accessibilityRole="button" accessibilityLabel={`Mostrar cuenta ${title.toLocaleLowerCase('es')}`} aria-pressed={selected} onPress={()=>onAccountChange?.(value)} style={{flex:1,minWidth:0,minHeight:68}}>
    <LinearGradient colors={gradient} start={{x:0,y:0}} end={{x:1,y:1}} style={{flex:1,paddingHorizontal:6,paddingVertical:12,alignItems:'center',justifyContent:'center'}}><Body numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{fontSize:width<370?14:width<600?16:22,fontWeight:'800',color:'#FFFFFF',textAlign:'center'}}>{title}</Body></LinearGradient>
   </Pressable>
   <Pressable testID={`home-statistics-${value}`} accessibilityRole="button" accessibilityLabel={`Ver transacciones y estadísticas ${adjective}`} accessibilityHint={`Abre las estadísticas de la cuenta ${title.toLocaleLowerCase('es')}`} onPress={()=>router.push({pathname:'/charts',params:{account:value,month}})} style={{width:width<600?52:72,minHeight:68,alignItems:'center',justifyContent:'center',borderLeftWidth:1,borderLeftColor:edge}}>
    <Svg width={width<600?33:42} height={width<600?33:42} viewBox="0 0 40 40" aria-hidden><Rect x="4" y="27" width="7" height="10" rx="1.5" fill={statsInk}/><Rect x="16" y="19" width="7" height="18" rx="1.5" fill={statsInk}/><Rect x="28" y="10" width="7" height="27" rx="1.5" fill={statsInk}/><Path d="M4 20C14 19 25 10 33 4M27 4h7v7" fill="none" stroke={statsInk} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></Svg>
   </Pressable>
  </View>;
 })}
 </View>;
}
