import {useEffect,useState} from 'react';
import {Pressable,View,useWindowDimensions} from 'react-native';
import {router,useIsFocused} from 'expo-router';
import {useTheme} from '../../design/ThemeProvider';
import {Body,Screen} from '../../ui/components';
import {LearningSection} from './LearningSection';
import {CreditLearn} from '../credit/CreditLearn';
import {useAccountScope} from '../money/accountScope';
import {getMoneyStore} from '../money/localStore';
import {DebtStore} from '../debts/store';
import {Sheet} from '../money/fields';
import {readChoices,saveChoice} from '../wellbeing/preferences';

function CreditGuide({close}:{close():void}){
  const [profile,setProfile]=useState<{hasCard:boolean;goal?:string;unavailable?:boolean}|null>(null);
  useEffect(()=>{
    let active=true;
    async function load(){
      const ledger=await getMoneyStore();
      const [choices,snapshot]=await Promise.all([readChoices(ledger,'personal'),new DebtStore(ledger).snapshot()]);
      const goal=choices['credit.goal']?.value;
      if(active)setProfile({
        hasCard:snapshot.debts.some(d=>!d.archived&&d.kind==='credit_card'),
        goal:typeof goal==='string'?goal:undefined
      });
    }
    void load().catch(()=>{if(active)setProfile({hasCard:false,unavailable:true});});
    return ()=>{active=false;};
  },[]);
  return <Sheet title="Salud crediticia" close={close}>
    {profile?.unavailable?<Body muted>No se pudo leer tu selección. Puedes consultar la guía general.</Body>:null}
    {profile?<CreditLearn hasCard={profile.hasCard} initial={profile.goal} back={close}
      save={async goal=>{
        if(profile.unavailable)throw Error('Preferencias no disponibles');
        await saveChoice(await getMoneyStore(),'personal','credit.goal',{value:goal});
      }}
      visitCards={()=>{close();router.push({pathname:'/(tabs)/my-debts',params:{tab:'credit'}});}}/>
      :<Body>Abriendo la guía…</Body>}
  </Sheet>;
}

export function LearnHub(){
  const {width}=useWindowDimensions();
  const {colors}=useTheme();
  const personal=useAccountScope()==='personal';
  const focused=useIsFocused();
  const [open,setOpen]=useState(false);
  useEffect(()=>{if(!personal||!focused)setOpen(false);},[personal,focused]);
  return <Screen title="Aprende" demo={false} subtitle="Un poco de conocimiento, más confianza para decidir.">
    {personal?<Pressable testID="learn-credit" accessibilityRole="button"
      accessibilityLabel="Salud crediticia. Aprende a crear o reparar tu crédito"
      onPress={()=>setOpen(true)}
      style={({pressed})=>({alignSelf:'stretch',flexDirection:'row',alignItems:'center',gap:12,
        borderRadius:16,borderWidth:1,borderColor:colors.line,backgroundColor:colors.mint,
        paddingHorizontal:16,paddingVertical:12,opacity:pressed?0.75:1})}>
      <View style={{flex:1,gap:3}}>
        <Body style={{color:colors.primary,fontSize:18,fontWeight:'800'}}>Salud crediticia</Body>
        <Body>Aprende a crear o reparar tu crédito</Body>
      </View>
      <Body style={{fontSize:26,lineHeight:32,fontWeight:'700',color:colors.primary}}>›</Body>
    </Pressable>:null}
    <View testID="learn-topic-columns" style={{flexDirection:width>=900?'row':'column',gap:16,alignItems:'stretch'}}><View testID="learn-financial-column" style={{flex:1,minWidth:0}}><LearningSection embedded tipsOnly/></View><View testID="learn-debt-column" style={{flex:1,minWidth:0}}><LearningSection debtOnly embedded/><LearningSection embedded lessonsOnly/></View></View>
    {personal&&focused&&open?<CreditGuide close={()=>setOpen(false)}/>:null}
  </Screen>;
}
