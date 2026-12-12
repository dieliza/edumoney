import {Image,Pressable,View} from 'react-native';
import {useTheme} from '../design/ThemeProvider';
import {CRASH_BOAT_LABEL} from '../design/crashBoat';
import {Body} from './components';
export function SceneThemeChoice(){const{preference,setPreference,colors}=useTheme(),selected=preference==='crash-boat';return <Pressable testID="theme-choice-crash-boat" accessibilityRole="button" accessibilityLabel={CRASH_BOAT_LABEL} accessibilityState={{selected}} onPress={()=>setPreference('crash-boat')} style={{flexDirection:'row',gap:12,alignItems:'center',padding:12,borderRadius:16,borderWidth:2,borderColor:selected?colors.primary:colors.line,backgroundColor:colors.surface}}><Image source={require('../../assets/themes/crash-boat-720.webp')} style={{width:64,height:58,borderRadius:10}}/><View style={{flex:1}}><Body style={{fontWeight:'700'}}>{CRASH_BOAT_LABEL}</Body><Body muted>Fondo de playa · superficies claras</Body></View>{selected?<Body>✓</Body>:null}</Pressable>;}
