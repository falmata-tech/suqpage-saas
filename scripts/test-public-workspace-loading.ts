import assert from 'node:assert/strict';
import {after,test} from 'node:test';
import fs from 'node:fs';
import {build} from 'esbuild';
import {chromium,type Browser} from '@playwright/test';

// Real route fallbacks and CSS with controlled pathname/translation ports.
const compiled=build({stdin:{loader:'tsx',resolveDir:process.cwd(),contents:`
 import React from 'react';import{createRoot}from'react-dom/client';
 import Loading from './components/PublicWorkspaceLoading';
 import RouteLoading from './components/RouteLoading';
 const query=new URLSearchParams(location.search);
 const scope=query.get('scope') as 'root'|'dashboard'|'public'|null;
 createRoot(document.getElementById('root')!).render(scope?<RouteLoading scope={scope}/>:<Loading variant={query.get('variant') as 'market'|'featured'|'page'}/>);
`},outfile:'/tmp/mirtpage-public-skeleton.js',bundle:true,write:false,platform:'browser',format:'iife',jsx:'automatic',plugins:[{name:'translation-only',setup(b){
 b.onResolve({filter:/^(?:@\/lib\/i18n\/ui|next\/navigation)$/},args=>({path:args.path,namespace:'fixture'}));
 b.onLoad({filter:/.*/,namespace:'fixture'},args=>({contents:args.path==='next/navigation'?'export const usePathname=()=>location.pathname;':'export const useUiText=()=>value=>value;',loader:'js'}));
}}]});
let browser:Browser|undefined;after(async()=>{await browser?.close();});
for(const variant of ['market','featured','page'] as const)test(`FE-074/036 ${variant} initial skeleton uses real slots, one status and no false actions`,async t=>{
 const bundle=await compiled;browser??=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext({reducedMotion:'reduce'});t.after(()=>context.close());
 const page=await context.newPage();await page.route('http://loading.fixture/**',route=>route.fulfill({contentType:'text/html',body:'<div id="root"></div>'}));
 await page.goto('http://loading.fixture/?variant='+variant);
 await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}@media(min-width:761px){#root{width:calc(100% - 244px);margin-left:244px}}'});
 for(const file of ['app/globals.css','app/landing.css','app/discovery.css','app/navigation.css'])await page.addStyleTag({content:fs.readFileSync(file,'utf8')});
 await page.addStyleTag({content:bundle.outputFiles.find(file=>file.path.endsWith('.css'))!.text});
 await page.addScriptTag({content:bundle.outputFiles.find(file=>file.path.endsWith('.js'))!.text});
 for(const width of [1440,1100,1024,768,390,320]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.locator('[role=status] > .sr-only').textContent(),variant==='featured'?'Loading Daily Featured':'Loading…','Initial status uses an existing translated message');
  const result=await page.evaluate(()=>({status:document.querySelectorAll('[role=status]').length,busy:document.querySelector('[role=status]')?.getAttribute('aria-busy'),actions:document.querySelectorAll('button,a,input,main').length,overflow:document.documentElement.scrollWidth>innerWidth+1,animations:[...document.querySelectorAll('[aria-hidden=true] i')].map(element=>getComputedStyle(element).animationName),blocks:[...document.querySelectorAll('[aria-hidden=true] i')].filter(element=>element.getClientRects().length).map(element=>({width:element.getBoundingClientRect().width,height:element.getBoundingClientRect().height})),map:[...document.querySelectorAll('[data-loading-layout=market]>div')].at(-1)?.getBoundingClientRect().height,columns:(()=>{const grid=document.querySelector('[data-loading-layout=featured] [class*=galleryWrap]>[class*=gallery]');return grid?getComputedStyle(grid).gridTemplateColumns.split(' ').length:0;})(),cardsFit:[...document.querySelectorAll('[data-loading-layout=featured] [class*=gallery]>[class*=card]')].every(element=>{const card=element.getBoundingClientRect(),grid=element.parentElement!.getBoundingClientRect();return card.left>=grid.left-1&&card.right<=grid.right+1;}),media:[...document.querySelectorAll('[data-loading-layout=featured] [class*=media]')].map(element=>element.getBoundingClientRect().height)}));
  assert.equal(result.status,1);assert.equal(result.busy,'true');assert.equal(result.actions,0);assert.equal(result.overflow,false,`${variant} ${width}px horizontal overflow`);assert.ok(result.blocks.every(block=>block.width>0&&block.height>0),'Every intended placeholder has nonzero visible geometry');assert.ok(result.animations.every(name=>name==='none'),'Reduced motion removes shimmer');
  if(variant==='market')assert.ok((result.map||0)>=180,'Initial map retains the main content area');
  if(variant==='featured')assert.equal(result.columns,({1440:2,1100:2,1024:2,768:1,390:2,320:1} as Record<number,number>)[width],'Featured skeleton reserves the balanced, naturally readable card columns');
  if(variant==='featured')assert.equal(result.cardsFit,true,'Featured skeleton cards stay within the gallery beside sponsors');
  if(variant==='featured')assert.ok(result.media.every(height=>height===(width<=620?132:154)),'Featured image slots match current card breakpoint');
  if(variant==='featured'){
   assert.equal(await page.locator('[data-loading-layout=featured] [class*=gallery]>[class*=card]').count(),4,'Skeleton reserves the current four-business maximum');
   assert.equal(await page.locator('[data-loading-layout=featured] [class*=featuredStatus]').count(),0,'No obsolete status panel is reserved');
   if(width<=620)assert.ok(await page.locator('[data-loading-layout=featured] [class*=sponsors]').evaluate(node=>node.getBoundingClientRect().y>=node.parentElement!.querySelector('[class*=galleryWrap]')!.getBoundingClientRect().bottom),'Loading sponsors follow the business list on phones');
   const categories=await page.locator('[data-loading-layout=featured] [class*=week]').evaluate(week=>({overflow:getComputedStyle(week).overflowX,tiles:[...week.children].map(tile=>{
    const rect=tile.getBoundingClientRect(),art=tile.querySelector('[class*=categoryArt]')!.getBoundingClientRect();
    return{width:rect.width,height:rect.height,artWidth:art.width,artHeight:art.height,nameLines:tile.querySelectorAll('[class*=copy] > i').length,dateSlots:tile.querySelectorAll('[class*=categoryDate]').length};
   })}));
   assert.equal(categories.overflow,'hidden','Inert category placeholders clip horizontally without adding controls');
   assert.equal(categories.tiles.length,7);
   for(const tile of categories.tiles){assert.ok(tile.width>=176&&tile.height>=92,'Category silhouettes match the readable live tile bounds');assert.equal(tile.artWidth,32);assert.equal(tile.artHeight,32);assert.equal(tile.nameLines,2);assert.equal(tile.dateSlots,1);}
  }
 }
});

test('FE-049 web route loading reserves the destination at desktop and phone widths',async t=>{
 const bundle=await compiled;browser??=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext({reducedMotion:'reduce'});t.after(()=>context.close());
 const css=bundle.outputFiles.find(file=>file.path.endsWith('.css'))!.text;
 const js=bundle.outputFiles.find(file=>file.path.endsWith('.js'))!.text;
 await context.route('http://loading.fixture/**',route=>route.fulfill({contentType:'text/html',body:`<style>*{box-sizing:border-box}body{margin:0}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden}${css}</style><div id="root"></div><script>${js}</script>`}));
 const page=await context.newPage();
 for(const [scope,path,variant] of [
  ['public','/login','form'],['public','/about','article'],['public','/showrooms','rows'],
  ['dashboard','/dashboard','cards'],['dashboard','/dashboard/products/24','form'],
  ['dashboard','/dashboard/support/35','thread'],['dashboard','/dashboard/reports','rows'],
  ['root','/invite/sample','form'],['root','/discover','market'],
 ]){
  await page.goto('http://loading.fixture'+path+'?scope='+scope);
  const skeleton=page.locator(`[data-loading-layout="${variant}"]`);
  await skeleton.waitFor();
  for(const width of [1440,320]){
   await page.setViewportSize({width,height:760});
   assert.equal(await page.getByRole('status').count(),1,path);
   assert.equal(await page.locator('button,input,a,[tabindex]').count(),0,path);
   assert.ok((await skeleton.boundingBox())!.height>140,path);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,path);
  }
 }
});
