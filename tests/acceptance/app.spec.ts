import type {Page} from '@playwright/test';
import {test, expect} from './fixtures';
import { execFileSync } from "node:child_process";
import {disposableBrowserTarget} from './disposable-target';
import path from "node:path";
import pg from 'pg';

async function readFeaturedOverride(target:ReturnType<typeof disposableBrowserTarget>,dateIso:string){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dateIso))throw new Error('A canonical Featured date is required.');
  const client=new pg.Client({connectionString:target.connectionString,connectionTimeoutMillis:5000,statement_timeout:5000,options:'-c default_transaction_read_only=on'});
  try{
    await client.connect();
    const day=await client.query<{mode:string}>('SELECT mode FROM featured_program_days WHERE date_iso=$1',[dateIso]);
    const lineup=await client.query<{business_id:number;position:number}>('SELECT business_id,position FROM featured_program_lineup WHERE date_iso=$1 ORDER BY position,business_id',[dateIso]);
    return {day:day.rows,lineup:lineup.rows.map(row=>({businessId:Number(row.business_id),position:Number(row.position)}))};
  }finally{await client.end();}
}

async function failFeaturedAudit(target:ReturnType<typeof disposableBrowserTarget>){
  const client=new pg.Client({connectionString:target.connectionString,connectionTimeoutMillis:5000,statement_timeout:5000});
  await client.connect();let functionCreated=false,triggerCreated=false;
  const cleanup=async()=>{try{if(triggerCreated)await client.query('DROP TRIGGER acceptance_featured_audit_failure ON audit_logs');if(functionCreated)await client.query('DROP FUNCTION acceptance_featured_audit_failure()');}finally{await client.end();}};
  try{
    await client.query("CREATE FUNCTION acceptance_featured_audit_failure() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'test audit write unavailable'; END $$");functionCreated=true;
    await client.query("CREATE TRIGGER acceptance_featured_audit_failure BEFORE INSERT ON audit_logs FOR EACH ROW WHEN (NEW.action='featured_program.day_saved') EXECUTE FUNCTION acceptance_featured_audit_failure()");triggerCreated=true;
    return cleanup;
  }catch(error){await cleanup();throw error;}
}

const mailpitURL = process.env.SUQPAGE_TEST_MAILPIT_URL!;
let loginAttempt = 0;
const installControlledVideoFixture = (handle = "selam-weave") =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [path.join(process.cwd(), "scripts/acceptance-video-fixture.mjs"), handle],
      { encoding: "utf8" },
    ),
  ) as { handle: string; updated: boolean };
async function latestEmailCode(email: string) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const response = await fetch(`${mailpitURL}/api/v1/messages`);
    if (response.ok) {
      const inbox = await response.json() as { messages?: Array<{ To?: Array<{ Address?: string }>; Snippet?: string }> };
      const message = inbox.messages?.find((item) => item.To?.some((recipient) => recipient.Address === email));
      const code = /\b(\d{6})\b/.exec(message?.Snippet || "")?.[1];
      if (code) return code;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No local email code arrived for ${email}.`);
}
async function loginWithEmailCode(page: Page, email: string, destination: RegExp = /\/dashboard(?:[/?#]|$)/) {
  loginAttempt += 1;
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${10 + loginAttempt}` });
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByLabel("Six-digit code")).toBeVisible();
  await page.getByLabel("Six-digit code").fill(await latestEmailCode(email));
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page).toHaveURL(destination);
  // The entry URL may commit before its server redirect reaches the role's
  // workspace. Wait for a usable signed-in screen before starting another job.
  if(new URL(page.url()).pathname.startsWith('/dashboard')){
    await expect(page.locator('.dashboard > main:visible')).toHaveCount(1);
    await expect(page.locator('.dashboard > main:visible h1')).toBeVisible();
  }
}
async function signOut(page: Page) {
  const accountSignOut=page.getByRole('main').getByRole('button',{name:'Sign out',exact:true});
  if (!await accountSignOut.isVisible()) await page.goto('/dashboard/account');
  await accountSignOut.click(); await expect(page).toHaveURL(/\/login$/);
}

// FE-040–043/BE-032–034: current standard-page acceptance replaces retired studios.
test('sign-in keeps credentials out of URLs before JavaScript is ready', async ({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block'});
  try {
    const page=await context.newPage();
    await page.goto('/login');
    const form=page.locator('form.platform-login-form');
    await expect(form.getByLabel('Email',{exact:true})).toBeDisabled();
    await expect(form.locator('button[type=submit]')).toBeDisabled();
    await expect(form).toHaveAttribute('method','post');
    await expect(form).toHaveAttribute('action','/api/auth/email/start');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/login$/);
  } finally { await context.close(); }
});

test('passwordless signup, private account contacts and sign-out',async({page})=>{
  const email=`acceptance-${Date.now()}@example.test`;
  await loginWithEmailCode(page,email,/\/request$/);
  // DEP-033: a credential-free build must not freeze the anonymous redirect.
  await page.goto('/login'); await expect(page).toHaveURL(/\/request$/);
  await expect(page.getByLabel('Your name',{exact:true})).toBeVisible();
  await page.reload(); await expect(page).toHaveURL(/\/request$/);
  await page.getByLabel('Your name',{exact:true}).fill('Acceptance owner');
  await page.getByLabel('Name buyers will see',{exact:true}).fill('Acceptance signup shop');
  await page.getByLabel('Link name',{exact:true}).fill('acceptance-chosen-'+Date.now());
  await expect(page.locator('#signup-handle-status')).toHaveText('Available');
  await page.getByLabel('Category',{exact:true}).selectOption('home-living');
  await page.getByLabel('Account phone (private)',{exact:true}).fill('+447700900999');
  await expect(page.getByRole('button',{name:'Finish setup',exact:true})).toBeDisabled();
  await page.getByRole('combobox',{name:'Country',exact:true}).selectOption('ET');
  await page.getByRole('combobox',{name:'Business city',exact:true}).fill('Addis Ababa');
  await page.getByRole('option').filter({hasText:'Addis Ababa'}).first().click();
  await expect(page.locator('input[name=placeId]')).not.toHaveValue('');
  await expect(page.locator('input[type=file]')).toHaveCount(0);
  await expect(page.getByText('Showroom color',{exact:true})).toHaveCount(0);
  await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Finish setup',exact:true}).click();
  await expect(page).toHaveURL(/\/dashboard\/page-editor\?view=preview$/);await expect(page.getByLabel('Page preview',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Showroom color',exact:true}).click();
  await page.getByLabel('Custom color',{exact:true}).fill('#ff00b8');
  await expect(page.locator('[data-business-profile]')).toHaveAttribute('data-store-accent','#FF00B8');
  await expect(page.locator('[data-business-profile] [class*=coverTint]')).toHaveCSS('opacity','0.08');
  await page.route('https://www.youtube-nocookie.com/embed/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Video fixture</title>'}));
  await page.getByRole('button',{name:/Play business video about/}).click();
  await expect(page.locator('[data-business-profile] iframe')).toBeVisible();
  await expect(page.locator('[data-business-profile] [class*=coverTint]')).toHaveCount(0);
  await page.getByRole('button',{name:'Choose color #B6FF00',exact:true}).click();
  await page.getByRole('button',{name:'Save',exact:true}).click();
  await expect(page).toHaveURL(/\/dashboard\/profile\/showroom\?saved=page$/);
  await expect(page.getByText('Changes saved.',{exact:true})).toBeVisible();
  await page.reload();
  await page.getByRole('link',{name:'Showroom color',exact:true}).click();
  await expect(page).toHaveURL(/task=color&returnTo=showroom$/);
  await expect(page.getByRole('button',{name:'Choose color #B6FF00',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Default',exact:true}).click();
  await page.getByRole('button',{name:'Save',exact:true}).click();
  await expect(page).toHaveURL(/\/dashboard\/profile\/showroom\?saved=page$/);
  await expect(page.getByText('Changes saved.',{exact:true})).toBeVisible();
  await page.reload();
  await page.getByRole('link',{name:'Showroom color',exact:true}).click();
  await expect(page.locator('[data-business-profile]')).not.toHaveAttribute('data-store-accent');
  await page.goto('/dashboard/business');await expect(page.locator('#owner-business-name')).toHaveCount(0);await expect(page.getByText('Acceptance signup shop',{exact:true}).last()).toBeVisible();
  await page.getByRole('link',{name:'Edit',exact:true}).click();await expect(page.getByLabel('Business name',{exact:true})).toHaveValue('Acceptance signup shop');
  await page.getByRole('button',{name:'Cancel',exact:true}).click();await expect(page).toHaveURL(/\/dashboard\/business$/);await expect(page.locator('#owner-business-name')).toHaveCount(0);
  await page.goto('/dashboard/account');await expect(page.locator('#profile-phone')).toHaveCount(0);await expect(page.getByText('+447700900999',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Edit account details',exact:true}).click();await expect(page.getByLabel('Account phone',{exact:true})).toHaveValue('+447700900999');
  await page.getByLabel('Account phone',{exact:true}).fill('+447700900998');await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page).toHaveURL(/\/dashboard\/account\?contact=saved$/);await expect(page.getByText('Changes saved.',{exact:true})).toBeVisible();await expect(page.locator('#profile-phone')).toHaveCount(0);
  await page.reload();await expect(page.getByText('+447700900998',{exact:true})).toBeVisible();await page.getByRole('link',{name:'Edit account details',exact:true}).click();await expect(page.getByLabel('Account phone',{exact:true})).toHaveValue('+447700900998');
  await page.goto('/request');await expect(page).toHaveURL(/\/dashboard\/profile$/);
  await page.goto('/dashboard/products');
  await expect(page.locator('.example-badge')).toHaveCount(3);
  await page.goto('/dashboard/inquiries');
  const practice=page.locator('summary').filter({hasText:'Customer message'});
  await expect(practice.getByText('Example',{exact:true})).toBeVisible();
  await practice.click();
  await expect(page.getByText('Could you tell me how many you can supply and when they would be ready?',{exact:true})).toBeVisible();
  await page.goto('/dashboard/account');
  await page.getByRole('checkbox',{name:'Show examples'}).uncheck();
  await page.goto('/dashboard/inquiries');
  await expect(practice).toHaveCount(0);
  await page.goto('/dashboard/products');
  await expect(page.locator('.example-badge')).toHaveCount(0);
  await page.goto('/dashboard/account');
  await expect(page.getByRole('checkbox',{name:'Show examples'})).not.toBeChecked();
  await page.getByRole('checkbox',{name:'Show examples'}).check();
  await page.goto('/dashboard/products');
  await expect(page.locator('.example-badge')).toHaveCount(3);
  await page.goto('/dashboard/inquiries');
  await expect(practice).toBeVisible();
  await signOut(page);await page.goto('/dashboard');await expect(page).toHaveURL(/\/login/);
});

test('self-service owner, staff product controls and inquiry lifecycle',async({},testInfo)=>{
  test.setTimeout(360_000);
  execFileSync(process.execPath,['--import','tsx',path.join(process.cwd(),'scripts/capture-launch-wiring.mjs')],{
    env:{...process.env,SUQPAGE_TEST_SCREENSHOT_DIR:testInfo.outputPath('workflows')},stdio:'pipe',timeout:330_000,maxBuffer:4*1024*1024,
  });
});

test('category product batches retain the map and shared filters on desktop and phones',async({},testInfo)=>{
  test.setTimeout(180_000);
  execFileSync(process.execPath,[path.join(process.cwd(),'scripts/capture-category-pagination.mjs')],{
    env:{...process.env,SUQPAGE_TEST_SCREENSHOT_DIR:testInfo.outputPath('category')},stdio:'pipe',timeout:150_000,maxBuffer:2*1024*1024,
  });
});

test('linked products offer a prepared message and first-party inbox contact',async({page})=>{
  for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:900});await page.goto('/@selam-weave');
    await page.locator('a[href*="?product="]').first().click();await expect(page).toHaveURL(/product=\d+/);
    const url=page.url();await page.reload();await expect(page).toHaveURL(url);
    const product=page.locator('[data-product-page]').filter({visible:true});
    await expect(product).toHaveCount(1);
    await expect(product.getByText('Example',{exact:true}).filter({visible:true})).toHaveCount(1);
    await page.getByRole('button',{name:'Inquire about this product only',exact:true}).click();
    const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Example',{exact:true})).toBeVisible();
    await expect(dialog.getByRole('heading',{name:'Inquire about this product',exact:true})).toBeVisible();
    await expect(dialog.getByRole('button',{name:'Copy message',exact:true})).toBeVisible();
    await dialog.getByRole('button',{name:'Send to AfricMade Inbox',exact:true}).click();
    await expect(dialog.getByRole('button',{name:'Send practice inquiry',exact:true})).toBeVisible();
    await expect(dialog.getByRole('textbox',{name:'Your message',exact:true})).toHaveValue(/I'm interested in:/);
    await expect(dialog.getByRole('textbox',{name:'Your name',exact:true})).toBeVisible();
    await expect(dialog.getByRole('textbox',{name:'Phone number',exact:true})).toBeVisible();
    await dialog.getByRole('button',{name:'Copy message',exact:true}).click();
    await expect(dialog.getByRole('textbox',{name:'Your message',exact:true})).toHaveValue(/I'm interested in:/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
  }
});

test('administrator and staff remain within workspace permissions',async({page,baseURL})=>{
  // Adds two real admin saves, reloads and readback to the existing two sign-ins.
  test.setTimeout(180_000);
  const target=disposableBrowserTarget(baseURL);
  await loginWithEmailCode(page,'admin@mirtpage.local');
  for(const route of ['/dashboard/admin/businesses','/dashboard/admin/staff','/dashboard/admin/page-reviews','/dashboard/admin/businesses?location=pending','/dashboard/support/agents','/dashboard/admin/sponsors','/dashboard/admin/featured-schedule']){
    const response=await page.goto(route);expect(response?.status()).toBe(200);await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('a[href*="/dashboard/requests"],a[href*="/dashboard/design-bank"]')).toHaveCount(0);
  }
  if(new URL(page.url()).origin!==target.origin)throw new Error('Featured form is not on the verified disposable app.');
  const dateInput=page.getByLabel('Program date',{exact:true}),currentDate=await dateInput.inputValue(),monday=new Date(`${currentDate}T12:00:00Z`);
  monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);const dateIso=monday.toISOString().slice(0,10);
  await dateInput.fill(dateIso);await page.getByRole('button',{name:'Open date',exact:true}).click();
  await expect(page.locator('.featured-lineup-panel h2')).toHaveText('Technology & energy');
  await expect(readFeaturedOverride(target,dateIso)).resolves.toEqual({day:[],lineup:[]});
  await page.locator('.featured-lineup-panel').getByRole('link',{name:'Edit',exact:true}).click();
  await page.getByRole('radio',{name:/^Manual\b/}).check();
  const eligible=page.getByRole('group',{name:'Eligible featured pages',exact:true}),checkboxes=eligible.locator('input[name="businessId"]');
  expect(await checkboxes.count()).toBeGreaterThanOrEqual(5);
  const candidates=await eligible.locator('.featured-business-row').evaluateAll(rows=>rows.slice(0,5).map(row=>({id:Number((row.querySelector('input[name="businessId"]') as HTMLInputElement).value),name:row.querySelector('strong')!.textContent!})));
  const checked=eligible.locator('input[name="businessId"]:checked');while(await checked.count())await checked.first().uncheck();
  for(const business of candidates.slice(0,4))await eligible.locator(`input[name="businessId"][value="${business.id}"]`).check();
  await expect(checked).toHaveCount(4);await expect(page.locator('.featured-lineup-capacity strong')).toHaveText('4 of 4 selected');
  const fourth=eligible.locator(`input[name="businessId"][value="${candidates[3].id}"]`),fifth=eligible.locator(`input[name="businessId"][value="${candidates[4].id}"]`);
  await expect(fifth).toBeDisabled();await fourth.uncheck();await expect(fifth).toBeEnabled();await fourth.check();await expect(fifth).toBeDisabled();
  for(const [index,business]of candidates.slice(0,4).entries())await eligible.locator(`input[name="position-${business.id}"]`).fill(String(4-index));
  const removeAuditFault=await failFeaturedAudit(target);
  try{
    await page.getByRole('button',{name:'Save lineup',exact:true}).click();
    await expect(page.locator('.featured-lineup-panel').getByRole('alert')).toHaveText('Could not save the featured business lineup.');
    await expect(readFeaturedOverride(target,dateIso)).resolves.toEqual({day:[],lineup:[]});
    await expect(page.locator('.featured-lineup-capacity strong')).toHaveText('4 of 4 selected');
  }finally{await removeAuditFault();}
  await page.getByRole('button',{name:'Save lineup',exact:true}).click();await expect(page).toHaveURL(new RegExp(`date=${dateIso}&saved=lineup$`));await expect(page.getByText('Lineup saved. The public schedule is updated.',{exact:true})).toBeVisible();
  await page.reload();await expect(page.locator('.featured-schedule-summary')).toContainText('Manual lineup');
  const manualOrder=candidates.slice(0,4).reverse();await expect(page.locator('.featured-lineup-panel .compact-business-row strong')).toHaveText(manualOrder.map(business=>business.name));
  await expect(readFeaturedOverride(target,dateIso)).resolves.toEqual({day:[{mode:'manual'}],lineup:manualOrder.map((business,index)=>({businessId:business.id,position:index+1}))});
  await page.locator('.featured-lineup-panel').getByRole('link',{name:'Edit',exact:true}).click();await page.getByRole('radio',{name:/^Automatic\b/}).check();await page.getByRole('button',{name:'Save lineup',exact:true}).click();await expect(page).toHaveURL(new RegExp(`date=${dateIso}&saved=lineup$`));
  await page.reload();await expect(page.locator('.featured-schedule-summary')).toContainText('Automatic');await expect(readFeaturedOverride(target,dateIso)).resolves.toEqual({day:[],lineup:[]});
  await expect(page.locator('.featured-lineup-panel .compact-business-row')).toHaveCount(4);
  for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:844});
    const separated=await page.locator('.featured-lineup-panel .compact-business-row').evaluateAll(rows=>rows.every(row=>{const name=row.querySelector('strong')!.getBoundingClientRect(),action=row.querySelector('a')!.getBoundingClientRect();return name.right<=action.left+1||name.bottom<=action.top+1;}));
    expect(separated).toBe(true);
  }

  await test.step('Sponsor advertiser upload, public cache readback and deactivation',()=>exerciseSponsorLifecycle(page,baseURL));
  await signOut(page);await loginWithEmailCode(page,'team-1@demo.mirtpage.local');
  await page.goto('/dashboard/admin');await expect(page).not.toHaveURL(/\/dashboard\/admin/);
  await page.goto('/dashboard/inquiries');await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/dashboard/business');await expect(page).toHaveURL(/\/dashboard$/);
});

test('operations home opens support and keeps its workspace controls usable', async ({page}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await loginWithEmailCode(page, 'operations-1@demo.mirtpage.local', /\/dashboard\/support\?queue=support$/);
  const support = page.getByRole('heading', {name: 'Business support', exact: true});
  await expect(support).toBeVisible();

  const brand = page.getByRole('link', {name: 'AfricMade home', exact: true}).filter({visible: true});
  for (const width of [1440, 960, 390]) {
    await page.setViewportSize({width, height: 900});
    await expect(brand).toHaveCount(1);
    const artwork = brand.locator('img').filter({visible: true});
    await expect(artwork).toHaveCount(1);
    const linkBox = await brand.boundingBox();
    const imageBox = await artwork.boundingBox();
    expect(linkBox).not.toBeNull();
    expect(imageBox).not.toBeNull();
    expect(imageBox!.x + imageBox!.width).toBeLessThanOrEqual(linkBox!.x + linkBox!.width + 1);
  }

  await page.getByRole('link', {name: 'Listing reports', exact: true}).filter({visible: true}).click();
  await expect(page.getByRole('heading', {name: 'Listing reports', exact: true})).toBeVisible();
  await brand.click();
  await expect(support).toBeVisible();

  await page.goto('/dashboard/admin/staff');
  await expect(page).toHaveURL(/\/dashboard\/support\?queue=support$/);
  await expect(support).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('API authorization, validation, health, and security headers',async({request})=>{
  const health=await request.get('/api/health');expect(health.status()).toBe(200);expect(await health.json()).toMatchObject({status:'ok'});
  for(const prefix of ['/api/malikt/companies','/api/malikt/requests','/api/requests','/api/client/requests','/api/operations/requests','/dashboard/requests','/dashboard/design-bank','/dashboard/design-sdk']){
    expect((await request.get(prefix)).status()).toBe(404);expect((await request.post(prefix,{data:{}})).status()).toBe(404);
  }
  expect((await request.get('/api/page-drafts/1')).status()).toBe(405);
  expect((await request.post('/api/page-drafts/1',{data:{action:'start'}})).status()).toBe(401);
  const invalid=await request.post('/api/inquiries',{data:{businessId:1,customerName:'X',contact:'12345',items:[]}});
  expect(invalid.status()).toBe(400);expect(await invalid.json()).toMatchObject({code:'invalid'});
  const home=await request.get('/');expect(home.headers()['x-frame-options']).toBe('DENY');
  expect(home.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(home.headers()['content-security-policy']).toContain("frame-src 'self' https://www.youtube-nocookie.com");
  expect(home.headers()['content-security-policy']).not.toContain('youtube.com ');
});

test('business video loads a privacy-enhanced frame only after activation',async({page})=>{
  expect(installControlledVideoFixture()).toEqual({handle:'selam-weave',updated:true});
  let requested=0;
  await page.route('https://www.youtube-nocookie.com/embed/**',async route=>{requested++;await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Video fixture</title><p>Controlled video fixture</p>'});});
  await page.goto('/@selam-weave');await expect(page.locator('iframe')).toHaveCount(0);expect(requested).toBe(0);
  await page.getByRole('button',{name:/Play business video about/}).click();
  const embed=new URL(await page.locator('iframe').getAttribute('src')||'');
  expect(embed.origin).toBe('https://www.youtube-nocookie.com');expect(embed.pathname).toBe('/embed/wJV9EDe_sFc');expect(embed.searchParams.get('autoplay')).toBe('1');
  await expect(page.frameLocator('iframe').getByText('Controlled video fixture',{exact:true})).toBeVisible();expect(requested).toBe(1);
});

// BE-036: a retained cart must survive the namespace upgrade in the real renderer.
test('legacy saved inquiry migrates and bookmarked assets remain available', async ({ page, request }) => {
  await page.goto('/@selam-weave');
  await page.locator('a[href*="?product="]').first().click();
  await page.getByRole('button', { name: 'Add to inquiry list', exact: true }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('suqpage-cart:selam-weave'))).not.toBeNull();
  const saved = await page.evaluate(() => {
    const key = 'suqpage-cart:selam-weave';
    const value = localStorage.getItem(key)!;
    localStorage.setItem('mirtpage-cart:selam-weave', value);
    localStorage.removeItem(key);
    return value;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('suqpage-cart:selam-weave'))).toBe(saved);
  expect(await page.evaluate(() => localStorage.getItem('mirtpage-cart:selam-weave'))).toBeNull();
  for (const url of ['/brand/africmade-mark.svg', '/uploads/seed/mirtpage/icon.png']) {
    expect((await request.get(url)).status()).toBe(200);
  }
});

// BE-040/FE-042: real browser regression for late results and query-only links.
test('human searches preserve latest typing, filters and product navigation',async({},testInfo)=>{
  test.setTimeout(180_000);
  execFileSync(process.execPath,[path.join(process.cwd(),'scripts/capture-human-search.mjs')],{
    env:{...process.env,SUQPAGE_SEARCH_CAPTURE_DIR:testInfo.outputPath('human-search')},stdio:'pipe',timeout:150_000,maxBuffer:2*1024*1024,
  });
});

// FE-019/BE-018: real production-mode staff actions, not canned API successes.
for (const [name, script] of [
  ['video request approval and public gallery update', 'capture-video-requests.ts'],
]) test(name, async ({}, testInfo) => {
  test.setTimeout(180_000);
  execFileSync(process.execPath, ['--import', 'tsx', path.join(process.cwd(), 'scripts', script)], {
    env: {...process.env, SUQPAGE_TEST_SCREENSHOT_DIR: testInfo.outputPath('workflow')},
    stdio: 'pipe', timeout: 150_000, maxBuffer: 4 * 1024 * 1024,
  });
});

test('FE-026 account security actions remain separate and reachable on phones', async ({page}) => {
  await loginWithEmailCode(page, 'operations-1@demo.mirtpage.local', /\/dashboard\/support(?:\?|$)/);
  await expect(page.getByRole('heading',{name:'Business support',exact:true})).toBeVisible();
  await page.goto('/dashboard/account');
  const main = page.getByRole('main');
  const signOutButton = main.getByRole('button', {name: 'Sign out', exact: true});
  const deletionLink = main.getByRole('link', {name: 'Request account deletion', exact: true});
  for (const width of [1440, 844, 390, 320]) {
    await page.setViewportSize({width, height: 844});
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const first = await signOutButton.boundingBox();
    const second = await deletionLink.boundingBox();
    expect(first).not.toBeNull(); expect(second).not.toBeNull();
    if (!first || !second) throw new Error('Account security actions must be visible.');
    const overlap = Math.max(0, Math.min(first.x + first.width, second.x + second.width) - Math.max(first.x, second.x))
      * Math.max(0, Math.min(first.y + first.height, second.y + second.height) - Math.max(first.y, second.y));
    expect(overlap).toBe(0);
    expect(first.height).toBeGreaterThanOrEqual(44);
    expect(second.height).toBeGreaterThanOrEqual(44);
    for (const control of [signOutButton, deletionLink]) {
      expect(await control.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
      })).toBe(true);
    }
  }
  await deletionLink.click(); await expect(page).toHaveURL(/\/account-deletion$/);
  await page.goBack(); await expect(page).toHaveURL(/\/dashboard\/account$/);
  await signOutButton.click(); await expect(page).toHaveURL(/\/login$/);
  expect((await page.request.get('/api/signup')).status()).toBe(401);
});

test('FE-026 styled owner back links occupy their full height before headings', async ({page}) => {
  await loginWithEmailCode(page, 'selam-weave@mirtpage.local');
  await page.goto('/dashboard/profile/handle?returnTo=showroom');
  const main = page.getByRole('main');
  const back = main.getByRole('link', {name: 'Back to your showroom', exact: true});
  const heading = main.getByRole('heading', {name: 'Showroom link', level: 1, exact: true});
  for (const width of [1440, 844, 390, 320]) {
    await page.setViewportSize({width, height: 844});
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => scrollTo(0, 0));
    const actionBox = await back.boundingBox();
    const headingBox = await heading.boundingBox();
    expect(actionBox).not.toBeNull(); expect(headingBox).not.toBeNull();
    if (!actionBox || !headingBox) throw new Error('The return action and page heading must be visible.');
    expect(actionBox.height).toBeGreaterThanOrEqual(44);
    expect(actionBox.y + actionBox.height).toBeLessThanOrEqual(headingBox.y + 0.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  await back.click(); await expect(page).toHaveURL(/\/dashboard\/profile\/showroom$/);
});

async function exerciseSponsorLifecycle(page:Page,baseURL:string|undefined){
  const target=disposableBrowserTarget(baseURL);
  const client=new pg.Client({connectionString:target.connectionString,connectionTimeoutMillis:5000,statement_timeout:5000,options:'-c default_transaction_read_only=on'});
  await client.connect();
  const name='A launch sponsor with a deliberately long business identity';
  try{
    await page.goto('/featured');await expect(page.locator('[data-sponsor-id]:visible')).toHaveCount(1);
    await page.goto('/dashboard/admin/sponsors');await page.getByRole('link',{name:'Create sponsor ad',exact:true}).click();
    await page.getByLabel('Business name',{exact:true}).fill(name);
    await page.getByLabel('Public position',{exact:true}).fill('1');
    await page.getByLabel('Short details',{exact:true}).fill('Reliable showroom supplies for growing businesses.');
    await page.getByLabel('Website',{exact:true}).fill('https://example.com/launch-sponsor');
    await page.getByLabel('Sponsor image',{exact:true}).setInputFiles(path.join(process.cwd(),'public/pwa/icon-512.png'));
    await page.getByRole('button',{name:'Create sponsor ad',exact:true}).click();await expect(page).toHaveURL(/saved=external/);
    const stored=(await client.query<{id:string;active:number;position:string;image_path:string;website_url:string}>('SELECT id,active,position,image_path,website_url FROM external_sponsor_ads WHERE name=$1',[name])).rows;
    expect(stored).toHaveLength(1);expect(Number(stored[0].active)).toBe(1);expect(Number(stored[0].position)).toBe(1);expect(stored[0].image_path).toMatch(/^\/media\//);expect(stored[0].website_url).toBe('https://example.com/launch-sponsor');
    const id=Number(stored[0].id),row=page.locator('.compact-business-row-action').filter({hasText:name});
    for(const width of [1440,390,320]){
      await page.setViewportSize({width,height:844});await expect(row).toBeVisible();
      const title=await row.locator('strong').boundingBox(),button=await row.getByRole('link',{name:'Edit',exact:true}).boundingBox();expect(title).not.toBeNull();expect(button).not.toBeNull();
      expect(title!.x+title!.width<=button!.x+1||title!.y+title!.height<=button!.y+1).toBe(true);
    }
    await page.goto('/featured');
    const sponsor=page.locator('[data-sponsor-id="external-'+id+'"]:visible');
    await expect(page.locator('[data-sponsor-id]:visible')).toHaveCount(1);
    await expect(sponsor).toBeVisible();
    await expect(sponsor).toContainText(name);await expect(sponsor).toHaveAttribute('href','https://example.com/launch-sponsor');await expect(sponsor).toHaveAttribute('target','_blank');
    await page.goto('/dashboard/admin/sponsors?edit=ad-'+id);await page.getByLabel('Active',{exact:true}).uncheck();await page.getByRole('button',{name:'Save sponsor ad',exact:true}).click();await expect(page).toHaveURL(/saved=external/);
    expect(Number((await client.query('SELECT active FROM external_sponsor_ads WHERE id=$1',[id])).rows[0].active)).toBe(0);
    await page.goto('/featured');await expect(page.locator('[data-sponsor-id="external-'+id+'"]:visible')).toHaveCount(0);
    await expect(page.locator('[data-sponsor-id]:visible')).toHaveCount(1);
    const ids=new Set<string>();for(let turn=0;turn<5;turn++){ids.add(await page.locator('[data-sponsor-id]:visible').getAttribute('data-sponsor-id')||'');await page.getByRole('button',{name:'Next sponsor',exact:true}).click();}
    expect(ids.has('external-'+id)).toBe(false);
  }finally{await client.end();}
}
