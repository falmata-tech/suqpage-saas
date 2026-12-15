import {test,expect} from './fixtures';
import type {Page} from '@playwright/test';

async function openFilters(page:Page) {
 const trigger=page.getByRole('button',{name:/^Filters, \d+ selected$/});
 if(await trigger.isVisible()){await trigger.click();return page.getByRole('dialog');}
 return page;
}
async function openFilter(page:Page,name:'Category'|'Country'|'City') {
 const controls=await openFilters(page);
 await controls.getByRole('button',{name:new RegExp(`^${name}(?:\\s*\\d+)?$`)}).click();
}
async function closeFilterOverview(page:Page) {
 const dialog=page.getByRole('dialog');
 if(await dialog.isVisible())await dialog.getByRole('button',{name:'Done',exact:true}).click();
}
async function clearCriteria(page:Page) {
 const controls=await openFilters(page);
 await controls.getByRole('button',{name:'Clear all',exact:true}).click();
 await closeFilterOverview(page);
}

test('FE-023 visitors can hide and restore examples while keeping their search', async ({page}) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto('/?view=search&p.q=selam');
 const examples=page.locator('.discovery-product-card .example-badge');
 const search=page.getByRole('searchbox',{name:'Search products',exact:true});
 await expect(examples.first()).toBeVisible();

 const controls=await openFilters(page);
 const preference=controls.getByRole('checkbox',{name:'Show examples',exact:true});
 await expect(preference).toBeChecked();
 await preference.uncheck();
 await closeFilterOverview(page);
 await expect(examples).toHaveCount(0);
 await expect(search).toHaveValue('selam');
 const results=await (await page.request.get('/api/discovery?scope=products&q=selam')).json();
 expect(results.searchProducts.every((product:{isDemo?:boolean})=>!product.isDemo)).toBe(true);

 await page.reload();
 await openFilters(page);
 await expect(preference).not.toBeChecked();
 await preference.check();
 await closeFilterOverview(page);
 await expect(examples.first()).toBeVisible();
});

test('FE-065 obsolete filter links recover without a document reload or a search',async({page})=>{
 let documents=0,searches=0;
 page.on('request',request=>{
  if(request.isNavigationRequest()&&request.frame()===page.mainFrame())documents++;
  if(new URL(request.url()).pathname==='/api/discovery')searches++;
 });
 await page.goto('/?offeringType=service');
 const recovery=page.getByRole('alert').filter({hasText:'Check your search filters.'});
 await expect(recovery).toBeVisible();
 expect(searches).toBe(0);
 await recovery.getByRole('link',{name:'Clear filters',exact:true}).click();
 await expect(page.getByRole('searchbox',{name:'Search businesses',exact:true})).toBeEnabled();
 const documentCount=documents,searchCount=searches;
 await page.evaluate(()=>history.pushState(null,'','/?p.madeToOrder=invalid'));
 await expect(recovery).toBeVisible();
 expect(documents).toBe(documentCount);
 expect(searches).toBe(searchCount);
 await recovery.getByRole('link',{name:'Clear filters',exact:true}).click();
 await expect(page.getByRole('searchbox',{name:'Search businesses',exact:true})).toBeEnabled();
 await expect(page).toHaveURL(/view=map/);
});

test('FE-065 business and product searches carry search and filters in both directions and clear to default browsing',async({page,request})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 const business=page.getByRole('searchbox',{name:'Search businesses',exact:true});
 const map=page.getByRole('region',{name:'Interactive OpenStreetMap map with clustered AfricMade page locations',exact:true});
 await expect(business).toBeVisible();await expect.poll(async()=>Number(await map.getAttribute('data-map-marker-count'))).toBeGreaterThan(0);
 await business.fill('selam');await expect.poll(async()=>Number(await map.getAttribute('data-map-marker-count'))).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Product listings',exact:true}).click();
 const product=page.getByRole('searchbox',{name:'Search products',exact:true});await expect(product).toHaveValue('selam');
 await expect(page.locator('.discovery-product-card').first()).toBeVisible();
 const response=await request.get('/api/discovery?scope=products&q=selam');expect(response.ok()).toBeTruthy();const result=await response.json();expect(result.searchProducts.length).toBeGreaterThan(0);
 await product.fill('selam');const card=page.locator('.discovery-product-card').first();await expect(card.locator('strong')).toHaveText(result.searchProducts[0].name);
 await expect(card.locator('p')).toHaveText(result.searchProducts[0].description);await expect(card.locator('p')).toBeVisible();
 await expect(card.getByRole('link',{name:'From '+result.searchProducts[0].businessName,exact:true})).toHaveAttribute('href',`/@${result.searchProducts[0].businessHandle}?ref=discovery`);
 await openFilter(page,'Country');await page.getByRole('checkbox',{name:'Ethiopia',exact:true}).check();await page.getByRole('button',{name:'Done',exact:true}).click();
 const criteria=new URLSearchParams({scope:'products',q:'selam',country:'ET'});
 const eligibility=await (await request.get('/api/discovery?'+criteria)).json();
 const productFilters=await openFilters(page);
 const custom=productFilters.getByRole('button',{name:'Made to order',exact:true});
 if(eligibility.hasMadeToOrder){
   await custom.click();await expect(custom).toHaveAttribute('aria-pressed','true');
   criteria.set('madeToOrder','true');
 }else await expect(custom).toBeDisabled();
 await closeFilterOverview(page);await expect(product).toBeVisible();
 const filtered=await (await request.get('/api/discovery?'+criteria)).json();
 await openFilter(page,'City');const cities=page.getByRole('dialog').getByRole('checkbox');
 const possible=filtered.places.filter((place:{countryCode:string;count:number})=>place.countryCode==='ET'&&place.count>0);
 expect(possible.length).toBeGreaterThan(0);
 await expect(cities).toHaveCount(possible.length);
 const chosen=Math.min(2,possible.length);
 for(let i=0;i<chosen;i++)await cities.nth(i).check();
 await page.getByRole('button',{name:'Done',exact:true}).click();
 const selectedFilters=await openFilters(page);await expect(selectedFilters.getByRole('button',{name:'City '+chosen,exact:true})).toBeVisible();await closeFilterOverview(page);
 await openFilter(page,'Country');await page.getByRole('checkbox',{name:'Ethiopia',exact:true}).uncheck();await page.getByRole('button',{name:'Done',exact:true}).click();const clearedCity=await openFilters(page);await expect(clearedCity.getByRole('button',{name:'City',exact:true})).toBeDisabled();await closeFilterOverview(page);
 await page.getByRole('button',{name:'Business locations',exact:true}).click();await expect(business).toHaveValue('selam');
 const mapFilters=await openFilters(page);
 await expect(mapFilters.getByRole('button',{name:'Made to order',exact:true})).toHaveAttribute('aria-pressed',String(eligibility.hasMadeToOrder));
 await closeFilterOverview(page);
 await openFilter(page,'Country');await expect(page.getByRole('checkbox',{name:'Ethiopia',exact:true})).not.toBeChecked();await page.getByRole('button',{name:'Done',exact:true}).click();
 await clearCriteria(page);await expect(business).toHaveValue('');await expect.poll(async()=>Number(await map.getAttribute('data-map-marker-count'))).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Product listings',exact:true}).click();await expect(product).toHaveValue('');
 await page.reload();await expect(product).toHaveValue('');await clearCriteria(page);await expect(page.locator('.discovery-product-card').first()).toBeVisible();
});

test('FE-065 a slower prior reply never replaces newer typing',async({page,request})=>{
 const response=await request.get('/api/discovery?scope=products&q=warka');expect(response.ok()).toBeTruthy();const current=await response.json();expect(current.searchProducts.length).toBeGreaterThan(0);
 await page.goto('/?view=search');const product=page.getByRole('searchbox',{name:'Search products',exact:true});
 await page.route('**/api/discovery?**',async route=>{
  const response=await route.fetch();if(new URL(route.request().url()).searchParams.get('q')==='selam')await new Promise(resolve=>setTimeout(resolve,900));
  await route.fulfill({response}).catch(()=>{});
 });
 const old=page.waitForRequest(r=>new URL(r.url()).pathname==='/api/discovery'&&new URL(r.url()).searchParams.get('q')==='selam');
 await product.fill('selam');await old;await product.fill('warka');
 await expect(page.locator('.discovery-product-card strong').first()).toHaveText(current.searchProducts[0].name);
 await page.waitForTimeout(1200);await expect(product).toHaveValue('warka');await expect(page.locator('.discovery-product-card strong').first()).toHaveText(current.searchProducts[0].name);
});

test('FE-065 failed searches retry and clearing cancels pending results',async({page})=>{
 await page.goto('/?view=search');const product=page.getByRole('searchbox',{name:'Search products',exact:true});
 await page.route('**/api/discovery?**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Search is unavailable. Try again.'})}));
 await product.fill('selam');await expect(page.getByRole('alert').filter({hasText:'Search is unavailable.'})).toBeVisible();
 await page.unroute('**/api/discovery?**');await page.getByRole('button',{name:'Try again',exact:true}).click();await expect(page.locator('.discovery-product-card').first()).toBeVisible();
 await page.route('**/api/discovery?**',async route=>{await new Promise(resolve=>setTimeout(resolve,700));await route.continue().catch(()=>{});});
 await product.fill('other pending query');await page.waitForTimeout(300);await clearCriteria(page);
 await page.waitForTimeout(900);await expect(page.locator('.discovery-product-card').first()).toBeVisible();await expect(page.locator('.discovery-product-card').first()).toBeVisible();
});


test('FE-065 product scrolling appends bounded pages and retains position across panel switches',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/?view=search');
 const cards=page.locator('.discovery-product-card'),list=page.locator('.discovery-search-results');
 await expect(cards).toHaveCount(12);await expect(page.getByRole('button',{name:'Product listings',exact:true})).toBeEnabled();
 const first=await cards.first().locator('strong').innerText();
 const pages:string[]=[];page.on('request',r=>{const url=new URL(r.url());if(url.pathname==='/api/discovery')pages.push(url.searchParams.get('page')||'1');});
 await list.evaluate(el=>{el.scrollTop=el.scrollHeight;});await expect(cards).toHaveCount(24);
 expect(await cards.first().locator('strong').innerText()).toBe(first);
 const position=await list.evaluate(el=>el.scrollTop);expect(position).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Business locations',exact:true}).click();await page.waitForTimeout(400);expect(pages.filter(p=>p==='2')).toHaveLength(1);
 await page.getByRole('button',{name:'Product listings',exact:true}).click();await expect(cards).toHaveCount(24);expect(await list.evaluate(el=>el.scrollTop)).toBe(position);
 await page.getByRole('searchbox',{name:'Search products',exact:true}).fill('selam');await expect.poll(()=>cards.count()).toBeLessThan(12);await expect.poll(()=>list.evaluate(el=>el.scrollTop)).toBe(0);
});

test('FE-065 failed append preserves cards and retries one page without automatic retry loop',async({page})=>{
 await page.goto('/?view=search');const cards=page.locator('.discovery-product-card');await expect(cards).toHaveCount(12);await expect(page.getByRole('button',{name:'Product listings',exact:true})).toBeEnabled();
 let calls=0;await page.route('**/api/discovery?**',async route=>{if(new URL(route.request().url()).searchParams.get('page')==='2'){calls++;await route.fulfill({status:503,contentType:'application/json',body:'{}'});}else await route.continue();});
 await page.locator('.discovery-search-results').evaluate(el=>{el.scrollTop=el.scrollHeight;});await expect(page.getByRole('button',{name:'Try again',exact:true})).toBeVisible();await expect(cards).toHaveCount(12);await expect(page.getByRole('button',{name:'Product listings',exact:true})).toBeEnabled();await page.waitForTimeout(500);expect(calls).toBe(1);
 await page.unroute('**/api/discovery?**');await page.getByRole('button',{name:'Try again',exact:true}).click();await expect(cards).toHaveCount(24);
});

test('FE-065 centered switch and layered cards support clicks, drag and reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/');
 const market=page.getByRole('main').getByRole('region',{name:'AfricMade Showrooms',exact:true});
 const stage=market.locator('.discovery-workbench'),switcher=market.getByRole('navigation',{name:'Search for',exact:true});
 const stageBox=(await stage.boundingBox())!,switchBox=(await switcher.boundingBox())!;
 expect(Math.abs(switchBox.x+switchBox.width/2-(stageBox.x+stageBox.width/2))).toBeLessThan(2);
 const handle=market.getByRole('button',{name:'Open Product listings',exact:true});const box=(await handle.boundingBox())!;
 await expect(handle.getByText('Swipe left',{exact:true})).toBeVisible();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2-70,box.y+box.height/2,{steps:5});await page.mouse.up();
 await expect(market.getByRole('searchbox',{name:'Search products',exact:true})).toBeVisible();
 await expect(market.getByRole('searchbox',{name:'Search businesses',exact:true})).toHaveCount(0);
 const mapHandle=market.locator('button[data-side="map"]');await expect(mapHandle.getByText("Swipe right",{exact:true})).toBeVisible();await mapHandle.click();await expect(market.getByRole('searchbox',{name:'Search businesses',exact:true})).toBeVisible();
});


test('FE-065 obsolete append never enters a replacement search and hidden panels do not load more',async({page,request})=>{
 const expected=await (await request.get('/api/discovery?scope=products&q=warka')).json();
 await page.goto('/?view=search');await expect(page.getByRole('button',{name:'Product listings',exact:true})).toBeEnabled();await expect(page.locator('.discovery-product-card')).toHaveCount(12);
 let appendCalls=0;await page.route('**/api/discovery?**',async route=>{if(new URL(route.request().url()).searchParams.get('page')==='2'){appendCalls++;const response=await route.fetch();await new Promise(resolve=>setTimeout(resolve,900));await route.fulfill({response}).catch(()=>{});}else await route.continue();});
 const append=page.waitForRequest(r=>new URL(r.url()).pathname==='/api/discovery'&&new URL(r.url()).searchParams.get('page')==='2');await page.locator('.discovery-search-results').evaluate(el=>el.scrollTop=el.scrollHeight);await append;
 await page.getByRole('searchbox',{name:'Search products',exact:true}).fill('warka');await expect(page.locator('.discovery-product-card strong').first()).toHaveText(expected.searchProducts[0].name);await page.waitForTimeout(1200);await expect(page.locator('.discovery-product-card')).toHaveCount(expected.searchProducts.length);expect(appendCalls).toBe(1);
 await page.getByRole('button',{name:'Business locations',exact:true}).click();await page.locator('.discovery-search-results').evaluate(el=>el.scrollTop=el.scrollHeight);await page.waitForTimeout(500);expect(appendCalls).toBe(1);
});

test('FE-065 saved inquiry stays clear of layered switching on phone, short and desktop views',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/?view=search&p.q=selam');
 await page.locator('.discovery-product-card').first().getByRole('button',{name:'Add to inquiry list',exact:true}).click();
 const inquiry=page.getByRole('button',{name:/^View inquiry list, /});await expect(inquiry).toBeVisible();
 for(const [width,height]of[[390,844],[320,480],[844,390],[1440,1000]]){
  await page.setViewportSize({width,height});
  await expect.poll(async()=>{
   const dock=await inquiry.boundingBox(),switcher=page.getByRole('button',{name:'Open Business locations',exact:true});
   if(!dock||dock.y+dock.height>height)return false;
   if(!await switcher.count())return true;
   const button=await switcher.boundingBox();return !!button&&Math.abs(button.y-dock.y)<=2&&button.x+button.width<=dock.x;
  }).toBe(true);
  await inquiry.click();await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button',{name:'Close',exact:true}).click();
  await page.getByRole('button',{name:'Business locations',exact:true}).click();
  await page.getByRole('button',{name:'Product listings',exact:true}).click();
  await expect(page.getByRole('searchbox',{name:'Search products',exact:true})).toHaveValue('selam');
 }
});

test('FE-065 empty short decks clear fixed navigation and recover after a height-only resize',async({page})=>{
 await page.goto('/?view=search&p.q=selam');await expect(page.locator('.discovery-product-card').first()).toBeVisible();
 await expect(page.locator('[data-inquiry-floating]')).toHaveCount(0);
 const viewport=page.locator('[data-dragging]');
 for(const [width,height]of[[320,480],[844,390]]){
  await page.setViewportSize({width,height});await expect(viewport).toHaveAttribute('data-compact','true');
  for(const map of[false,true]){
   await page.getByRole('button',{name:map?'Business locations':'Product listings',exact:true}).click();await expect(viewport).toHaveAttribute('data-swapping','false');
   const front=map?page.locator('.discovery-map-shell[data-open=true]'):page.locator('#discovery-search-panel[data-open=true]');
   await expect.poll(async()=>{const b=await front.boundingBox(),nav=page.locator('.public-mobile-tabs'),n=await nav.isVisible()?await nav.boundingBox():null;return !!b&&b.y+b.height<=(n?.y??height)+1;}).toBe(true);
   await expect(page.locator('[data-side]')).toHaveCount(0);
  }
 }
 await page.setViewportSize({width:320,height:420});await page.evaluate(()=>document.documentElement.style.fontSize='32px');await expect(viewport).toHaveAttribute('data-tiny','true');
 const market=page.locator('.public-market-experience');expect(await market.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
 const reset=page.getByRole('button',{name:'Reset map',exact:true});await reset.scrollIntoViewIfNeeded();await reset.click();
 await page.setViewportSize({width:320,height:568});await expect(viewport).toHaveAttribute('data-tiny','false');
 await page.evaluate(()=>document.documentElement.style.fontSize='16px');await expect(viewport).toHaveAttribute('data-tiny','false');
 await page.getByRole('button',{name:'Product listings',exact:true}).click();await expect(page.getByRole('searchbox',{name:'Search products',exact:true})).toHaveValue('selam');
});
