import {Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import type {ExampleVisibility} from '../../../lib/example-visibility';
import {useApp} from './runtime';
import {colors,Icon} from './ui';

export function checkboxKeyboard(toggle:()=>void) {
  return Platform.OS==='web'?{onKeyDown:(event:{key:string;repeat?:boolean;preventDefault:()=>void})=>{
    if(event.key===' '||event.key==='Spacebar'){
      event.preventDefault();
      if(!event.repeat)toggle();
    }
  }}:{};
}

export function ExampleVisibilityToggle({preference}: {preference:ExampleVisibility}) {
  const {t}=useApp();
  const checked=!preference.hideExamples;
  const toggle=()=>preference.setHideExamples(checked);
  return <Pressable accessibilityRole="checkbox" accessibilityState={{checked}} aria-checked={checked} onPress={toggle} {...checkboxKeyboard(toggle)} style={styles.toggle}>
    <View style={styles.check}>{checked&&<Icon name="check" size={16} color={colors.brand}/>}</View>
    <Text style={styles.label}>{t('Show examples')}</Text>
  </Pressable>;
}

export function ExampleBadge() {
  const {t}=useApp();
  return <Text style={styles.badge}>{t('Example')}</Text>;
}

const styles=StyleSheet.create({
  toggle:{minHeight:44,flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:8},
  check:{height:20,width:20,borderWidth:1,borderColor:colors.muted,borderRadius:4,alignItems:'center',justifyContent:'center'},
  label:{color:colors.ink,fontWeight:'600',flexShrink:1,fontSize:14},
  badge:{alignSelf:'flex-start',color:'#42545a',backgroundColor:'#f0f3f2',fontSize:11,lineHeight:16,fontWeight:'700',paddingHorizontal:5,borderRadius:4},
});
