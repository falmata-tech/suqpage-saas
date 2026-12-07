import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

async function component(entry:string){
 const built=await build({entryPoints:[entry],bundle:true,write:false,platform:'node',format:'cjs',packages:'external',plugins:[{name:'actual-rnweb-renderer',setup(b){
  b.onResolve({filter:/^(?:react(?:\/jsx-runtime)?|react-native-web)$/},a=>({path:a.path,external:true}));
  b.onResolve({filter:/^react-native$/},()=>({path:'native',namespace:'ports'}));
  b.onResolve({filter:/^(?:\.\/runtime|\.\/ui|\.\/YouTubeVideo|react-native-svg|react-native-safe-area-context)$/},a=>({path:a.path,namespace:'ports'}));
  b.onLoad({filter:/.*/,namespace:'ports'},a=>({loader:'js',contents:a.path==='native'?`export * from 'react-native-web';export const Modal=({children})=>children;export const useWindowDimensions=()=>({width:390,height:844,fontScale:1});`
   :a.path==='./runtime'?`export const useApp=()=>({t:(s,p={})=>s.replace(/\{(\w+)\}/g,(_,k)=>p[k]??''),ownerRequest:()=>{throw Error('Unexpected request')}});`
   :a.path==='./ui'?`import React from 'react';export const colors={ink:'#202426',muted:'#5e6e75',brand:'#c43a00',line:'#d5dfdf'},s={};export const Icon=()=>null,Photo=()=>null,Copy=({children})=>React.createElement('span',null,children),Button=({label})=>React.createElement('button',null,label);`
   :a.path==='react-native-safe-area-context'?`export const useSafeAreaInsets=()=>({bottom:0});`
   :a.path==='react-native-svg'?`export default 'svg';export const Defs='defs',LinearGradient='linearGradient',Stop='stop',Rect='rect';`
   :`export default ()=>null;`}));
 }}]});
 const module={exports:{} as {default:React.ComponentType<Record<string,unknown>>}};
 vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports,require:createRequire(import.meta.url),console,URL,URLSearchParams,process});return module.exports.default;
}

test('FE_BASE installed RNWeb renders both selected and unselected location radio states',async()=>{
 const Choices=await component('apps/mobile/src/LocationVisibilityChoices.tsx');
 for(const value of['area','storefront']){
  const html=renderToStaticMarkup(React.createElement(Choices,{value,t:(s:string)=>s,onChange:()=>{}}));
  assert.equal((html.match(/role="radio"/g)||[]).length,2);
  assert.equal((html.match(/aria-checked="true"/g)||[]).length,1);
  assert.equal((html.match(/aria-checked="false"/g)||[]).length,1);
  assert.ok(html.includes('Show on map')&&html.includes('Show my city'));
 }
});

test('FE_BASE actual color picker exposes bounded range values and current preset in installed RNWeb',async()=>{
 const Picker=await component('apps/mobile/src/StorefrontAccentPicker.tsx');
 const html=renderToStaticMarkup(React.createElement(Picker,{value:'#087F75',disabled:false,onChange:()=>{},onClose:()=>{}}));
 assert.equal((html.match(/role="slider"/g)||[]).length,3);
 assert.equal((html.match(/aria-valuemin="0"/g)||[]).length,3);
 assert.equal((html.match(/aria-valuemax="100"/g)||[]).length,3);
 assert.equal((html.match(/aria-valuenow="\d+"/g)||[]).length,3);
 assert.ok(html.includes('aria-pressed="true"'));
 const disabled=renderToStaticMarkup(React.createElement(Picker,{value:'',disabled:true,onChange:()=>{},onClose:()=>{}}));
 assert.equal((disabled.match(/role="slider"/g)||[]).length,3);assert.ok(disabled.includes('aria-disabled="true"'));
});
