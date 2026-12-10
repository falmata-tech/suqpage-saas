import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
import {chromium,expect} from '@playwright/test';
const require=createRequire(import.meta.url);

test('FE-050 returning to a photo during resize keeps the visible slide, selection and interactivity together',{timeout:30_000},async()=>{
 const output=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
  import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
  import Gallery from './components/showroom/ProductMediaGallery';
  const image='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"/%3E';
  const root=createRoot(document.getElementById('root'));flushSync(()=>root.render(<Gallery name="Example" items={[{kind:'image',ref:image},{kind:'image',ref:image+'%20'},{kind:'video',ref:'youtube:abcdefghijk'},{kind:'video',ref:'youtube:lmnopqrstuv'}]}/>));
 `},bundle:true,write:false,format:'iife',platform:'browser',outdir:'out',loader:{'.module.css':'local-css'},plugins:[{name:'gallery-translations',setup(p){
  p.onResolve({filter:/^react(?:\/jsx(?:-dev)?-runtime)?$/},a=>({path:require.resolve(a.path)}));
  p.onResolve({filter:/^@\/lib\/i18n\/ui$/},a=>({path:a.path,namespace:'translation'}));
  p.onLoad({filter:/.*/,namespace:'translation'},()=>({loader:'js',contents:"export const useUiText=()=> (s,p={})=>s.replaceAll('{number}',String(p.number??'')).replaceAll('{total}',String(p.total??''));"}));
 }}]});
 const browser=await chromium.launch();try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.setContent('<main id="root" style="width:340px;margin:0"></main>');
  // Hold only observer delivery. Layout, scrolling, React handlers and rendered
  // controls are real Chrome; delivering while a scroll state update is queued
  // reproduces the independently observed CI return-to-photo/resize ordering.
  await page.evaluate(`(()=>{const callbacks=[];window.galleryResize=()=>callbacks.forEach(fn=>fn());window.ResizeObserver=class {constructor(callback){callbacks.push(callback);}observe(){}unobserve(){}disconnect(){}};})()`);
  await page.addStyleTag({content:output.outputFiles.find(f=>f.path.endsWith('.css'))!.text});
  await page.addScriptTag({content:output.outputFiles.find(f=>f.path.endsWith('.js'))!.text});
  const gallery=page.getByRole('region',{name:'Photos and videos'}),track=gallery.locator('[tabindex="0"]');
  await expect(gallery.getByRole('button',{name:'Photo 2',exact:true})).toBeEnabled();
  for(const width of [270,340,270]){
   await gallery.getByRole('button',{name:'Photo 2',exact:true}).click();
   await expect(gallery.getByRole('button',{name:'Photo 2',exact:true})).toHaveAttribute('aria-pressed','true');
   const returned=await track.evaluate((element,width)=>{
    document.getElementById('root')!.style.width=width+'px';
    element.scrollTo({left:0,behavior:'instant'});
    element.dispatchEvent(new Event('scroll',{bubbles:true}));
    (window as unknown as {galleryResize:()=>void}).galleryResize();
    return {left:element.scrollLeft,width:element.clientWidth};
   },width);
   assert.equal(returned.left,0,'A resize callback must not restore Photo 2 after the visitor returned to Photo 1');
   await expect(gallery.getByRole('button',{name:'Photo 1',exact:true})).toHaveAttribute('aria-pressed','true');
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.deepEqual(await track.evaluate(el=>({left:el.scrollLeft,active:[...el.children].findIndex(e=>!(e as HTMLElement).inert)})),{left:0,active:0});
   assert.equal(await gallery.locator('iframe').count(),0);
   await track.evaluate(element=>{
    element.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    element.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
    (window as unknown as {galleryResize:()=>void}).galleryResize();
   });
   await expect(gallery.getByRole('button',{name:'Photo 1',exact:true})).toHaveAttribute('aria-pressed','true');
   assert.equal(await track.evaluate(el=>el.scrollLeft),0,'Rapid keyboard reversal preserves the latest control selection');
  }
 }finally{await browser.close();}
});
