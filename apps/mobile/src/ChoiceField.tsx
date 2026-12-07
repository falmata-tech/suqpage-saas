import React,{useRef,useState}from'react';
import{Platform,Pressable,Text,View}from'react-native';
import{Sheet}from'./chrome';
import{colors,Icon}from'./ui';
export default function ChoiceField({label,value,options,onChange,disabled=false}:{label:string;value:string;options:ReadonlyArray<{value:string;label:string}>;onChange:(value:string)=>void;disabled?:boolean}) {
  const[open,setOpen]=useState(false),control=useRef<View>(null);
  const selected=options.find(option=>option.value===value);
  function close(){setOpen(false);if(Platform.OS==='web')requestAnimationFrame(()=>control.current?.focus());}
  return <View style={{gap:7}}><Text style={{fontSize:14,lineHeight:21,fontWeight:'600',color:colors.ink}}>{label}</Text>
    <Pressable ref={control} accessibilityRole="button" accessibilityLabel={[label,selected?.label].filter(Boolean).join(', ')} accessibilityState={{expanded:open,disabled}} aria-expanded={open} disabled={disabled} onPress={()=>setOpen(true)} style={{minHeight:48,borderWidth:1,borderColor:colors.line,borderRadius:8,padding:12,backgroundColor:'white',flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}><Text style={{fontSize:16,lineHeight:24,color:colors.ink,flex:1}}>{selected?.label??''}</Text><Icon name="down" size={18} color={colors.muted}/></Pressable>
    <Sheet visible={open} title={label} onClose={close}>{options.map(option=><Pressable key={option.value} accessibilityRole="button" accessibilityLabel={option.label} accessibilityState={Platform.OS==='web'?{}:{selected:option.value===value}} aria-pressed={option.value===value} disabled={disabled} onPress={()=>{onChange(option.value);close();}} style={{minHeight:48,paddingVertical:12,paddingHorizontal:8,borderBottomWidth:1,borderColor:colors.line,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}><Text style={{fontSize:16,lineHeight:24,color:colors.ink,flex:1}}>{option.label}</Text>{option.value===value&&<Icon name="check" color={colors.brand}/>}</Pressable>)}</Sheet>
  </View>;
}
