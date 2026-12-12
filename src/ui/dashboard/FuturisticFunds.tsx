import {useEffect,useState} from 'react';
import {AppState,Pressable,View,Text,useWindowDimensions} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useTheme} from '../../design/ThemeProvider';
import {morroLight} from '../../design/dashboard/solar';
import {formatMoney} from '../../modules/money/domain';
import {NativeMorro} from './NativeMorro';
import type {FuturisticFundsProps} from './types';
export function FuturisticFunds(p:FuturisticFundsProps){const {name}=useTheme(),{width}=useWindowDimensions(),[now,setNow]=useState(()=>new Date());useEffect(()=>{let timer:ReturnType<typeof setInterval>;const resume=()=>{clearInterval(timer);if(AppState.currentState==='active'){setNow(new Date());timer=setInterval(()=>setNow(new Date()),60000);}};resume();const sub=AppState.addEventListener('change',resume);return()=>{clearInterval(timer);sub.remove();};},[]);const dark=name==='dark',ink=dark?'#EFFFFF':'#07394A',surface=dark?'#022E42':'#DFF5F4',aqua=dark?'#56EFDC':'#007D78',money=(v:number|undefined)=>v===undefined?'…':formatMoney(v),light=morroLight(now);return <View style={{backgroundColor:surface,borderRadius:26,padding:18,gap:18,overflow:'hidden'}}>
 <NativeMorro night={light.night}/>
 <Text style={{color:ink,textAlign:'right',fontSize:14}}>{new Intl.DateTimeFormat('es-PR',{dateStyle:'long'}).format(now)}</Text>
 <Pressable accessibilityRole="button" accessibilityLabel="Consultar total de fondos" onPress={()=>p.open('all')} style={{alignSelf:'center',width:235,height:235,borderRadius:118,borderWidth:12,borderColor:aqua,alignItems:'center',justifyContent:'center',gap:10,backgroundColor:dark?'#00222F':'#ECFFFC'}}><Ionicons name="layers-outline" color={aqua} size={32}/><Text style={{color:ink,fontSize:18}}>Total de fondos</Text><Text style={{color:ink,fontSize:32,fontWeight:'800'}}>{money(p.total)}</Text></Pressable>
 <Pressable accessibilityRole="button" accessibilityLabel="Administrar balance disponible" onPress={()=>p.open('available')} style={{borderWidth:1,borderColor:aqua,borderRadius:24,padding:22,flexDirection:'row',alignItems:'center',gap:18}}><Ionicons name="wallet-outline" size={46} color={aqua}/><View><Text style={{color:ink,fontSize:18}}>Balance disponible</Text><Text style={{color:ink,fontSize:34,fontWeight:'800'}}>{money(p.available)}</Text></View></Pressable>
 {p.actions}
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>{p.items.map(item=><Pressable key={item.kind} accessibilityRole="button" accessibilityLabel={`Administrar ${item.title}`} onPress={()=>p.open(item.kind)} style={{flexBasis:width>650?'18%':'45%',flexGrow:1,alignItems:'center',paddingVertical:12,gap:10}}><Ionicons name={item.kind==='ira'?'stats-chart-outline':item.kind==='goals'?'flag-outline':item.kind==='budget'?'calendar-outline':item.kind==='emergency'?'shield-checkmark-outline':'wallet-outline'} size={34} color={aqua}/><Text style={{color:ink,fontSize:16,textAlign:'center'}}>{item.title}</Text><Text style={{color:ink,fontSize:24,fontWeight:'700'}}>{money(item.value)}</Text></Pressable>)}</View>
 {p.error?<Text accessibilityRole="alert" style={{color:ink}}>{p.error}</Text>:null}</View>;}
