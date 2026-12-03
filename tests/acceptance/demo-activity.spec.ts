import {createUiText} from '../../lib/i18n/core';
import {formatEtbOfferPrice} from '../../lib/offering-presentation';
import type {Offering} from '@africmade/contracts';
import am from '../../lib/i18n/messages/am.json';
import om from '../../lib/i18n/messages/om.json';
import so from '../../lib/i18n/messages/so.json';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {test,expect} from './fixtures';

type ScenarioResult={handle:string;businessId:number;productId:number;stage:number;update:string;revision:string;
 product:{availability:string;capacitySummary:string;priceMinor:number|null};about:string;catalogProductIds:number[]};
const scenario=(action:'prepare'|'advance'|'pause')=>JSON.parse(execFileSync(process.execPath,
 ['--import','tsx',path.resolve('tests/acceptance/demo-scenario-fixture.ts'),action],{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']})) as ScenarioResult;

test('FE-079 ordinary demo stages reach already-open desktop and phone without losing inquiry drafts',async({page,context,request},testInfo)=>{
 test.setTimeout(150000);
 const phone=await context.newPage();const pages=[{page,width:1440,expanded:false},{page:phone,width:390,expanded:false}];
 try{
  const prepared=scenario('prepare');scenario('advance');
  for(const surface of pages){
   await surface.page.setViewportSize({width:surface.width,height:900});
   await surface.page.goto('/@'+prepared.handle);
   if (surface.width < 800) await surface.page.getByRole('button',{name:'Our story',exact:true}).click();
   const more=surface.page.getByRole('region',{name:'Our story',exact:true}).getByRole('button',{name:'Read more',exact:true});
   if(await more.count()){await more.click();surface.expanded=true;}
   if (surface.width < 800) await surface.page.getByRole('button',{name:'Products',exact:true}).click();
   await surface.page.locator(`a[href*="?product=${prepared.productId}"]`).first().click();
   await expect(surface.page).toHaveURL(new RegExp('product='+prepared.productId));
   await surface.page.getByRole('button',{name:'Inquire about this product only',exact:true}).click();
   const dialog=surface.page.getByRole('dialog');await expect(dialog).toBeVisible();
   await dialog.getByRole('button',{name:'Send to AfricMade Inbox',exact:true}).click();
   await dialog.getByRole('textbox',{name:'Your message',exact:true}).fill(`Keep this edited ${surface.width} inquiry.`);
   await surface.page.screenshot({path:testInfo.outputPath('workflow',`demo-${surface.width}-before.png`),fullPage:true});
  }
  // Two separate due transitions: the dispatch stage retains product facts,
  // then limited supply changes the related facts and published business update.
  const profileOnly=scenario('advance');expect(profileOnly.stage).toBe(1);
  const started=Date.now(),limited=scenario('advance');expect(limited.stage).toBe(2);expect(limited.product.availability).toBe('limited');
  const response=await request.get('/api/mobile/v1/shops/'+prepared.handle);expect(response.ok()).toBeTruthy();expect(response.headers()['cache-control']).toMatch(/no-store/);
  const fresh=await response.json(),product:Offering=fresh.products.find((p:{id:number})=>p.id===prepared.productId);
  expect(limited.catalogProductIds).toHaveLength(4);expect(fresh.products.map((p:{id:number})=>p.id).sort((a:number,b:number)=>a-b)).toEqual(limited.catalogProductIds);
  expect(fresh.publicRevision).toBe(limited.revision);expect(product.availability).toBe('limited');expect(product.capacitySummary).toBe(limited.product.capacitySummary);expect(fresh.about).toBe(limited.about);
  for(const surface of pages){
   await expect(surface.page.getByText('Limited availability',{exact:true}).first()).toBeVisible({timeout:25000});
   const dialog=surface.page.getByRole('dialog');await expect(dialog.getByRole('textbox',{name:'Your message',exact:true})).toHaveValue(`Keep this edited ${surface.width} inquiry.`);
   await surface.page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
   if (surface.width < 800) await surface.page.getByRole('button',{name:'Our story',exact:true}).click();
   const story=surface.page.getByRole('region',{name:'Our story',exact:true});
   await expect(story.getByText(limited.update,{exact:false})).toBeVisible();
   if(surface.expanded)await expect(story.getByRole('button',{name:'Read less',exact:true})).toBeVisible();
   await surface.page.screenshot({path:testInfo.outputPath('workflow',`demo-${surface.width}-after.png`),fullPage:true});
   expect(await surface.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
  for(const [locale,messages] of Object.entries({am,om,so}))for(const surface of pages){
   await surface.page.locator('.language-selector select:visible').selectOption(locale);await expect(surface.page.locator('html')).toHaveAttribute('lang',locale);
   const t=createUiText(messages);
   if (surface.width < 800) await surface.page.getByRole('button',{name:t('Products'),exact:true}).click();
   const row=surface.page.locator('[data-product-page] [class*=priceRow]');
   if(product.priceQuantity && product.supplyUnit) {
    await expect(row.locator('strong')).toHaveText(formatEtbOfferPrice(product.priceMinor,product.priceQuantity,product.supplyUnit,t));
   } else {
    await expect(row.locator('span')).toHaveText(t('Sold by {value1}',{value1:'bars'}));
   }
   if (surface.width < 800) await surface.page.getByRole('button',{name:t('Our story'),exact:true}).click();
   await expect(surface.page.getByRole('region',{name:t('Our story'),exact:true}).getByText(limited.update,{exact:false})).toBeVisible();
   expect(await surface.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   await surface.page.screenshot({path:testInfo.outputPath('workflow',`demo-${surface.width}-${locale}.png`),fullPage:true});
  }
  await testInfo.attach('demo-stage-readback',{body:Buffer.from(JSON.stringify({stage:limited.stage,availability:product.availability,revision:fresh.publicRevision,elapsedMilliseconds:Date.now()-started,viewports:pages.map(p=>p.width),clock:'accelerated local stages; real foreground polling',externalMessagesSent:0})),contentType:'application/json'});
 }finally{try{scenario('pause');}finally{await phone.close();}}
});
