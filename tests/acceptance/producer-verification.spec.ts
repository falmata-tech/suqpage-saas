import {createClient} from '@supabase/supabase-js';
import type {Shop} from '@africmade/contracts';
import {randomUUID} from 'node:crypto';
import type {Page} from '@playwright/test';
import pg from 'pg';
import {expect, test} from './fixtures';
import {disposableBrowserTarget} from './disposable-target';

test.use({channel:process.env.SUQPAGE_QA_GOOGLE_CHROME==='1'?'chrome':undefined});

test('FE-081 a buyer can explore the example showroom and inquire from its catalog', async ({page,baseURL,request},testInfo) => {
  disposableBrowserTarget(baseURL);
  await page.setViewportSize({width:390,height:844});
  await page.context().setExtraHTTPHeaders({'x-forwarded-for':'198.51.100.102'});
  const handle = 'blue-nile-apiary';
  const readShop = async () => await (await request.get(`/api/mobile/v1/shops/${handle}`)).json() as Shop;
  const sample = await readShop();
  const product = sample.products.find(item => item.availability === 'available' && item.options.length === 0);
  expect(product).toBeDefined();
  expect(sample.showroomFacts?.producerStatus).toBe('example_verified');
  const baseline = sample.showroomFacts?.estimatedVisits30Days;
  expect(typeof baseline).toBe('number');

  await page.goto(`/@${handle}`);
  await expect(page.getByText('Example verification',{exact:true}).filter({visible:true})).toHaveCount(1);
  await expect(page.getByText('Verified producer',{exact:true}).filter({visible:true})).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Our story',exact:true})).toBeVisible();
  await expect.poll(async () => (await readShop()).showroomFacts?.estimatedVisits30Days).toBe(baseline! + 1);
  const dailyRepeat = page.waitForResponse(response => response.url().endsWith('/api/analytics/network-visit'));
  await page.reload();
  expect((await dailyRepeat).status()).toBe(204);
  await expect(page.getByRole('term').filter({hasText:/^Estimated visits$/})).toBeVisible();
  expect((await readShop()).showroomFacts?.estimatedVisits30Days).toBe(baseline! + 1);
  const distinct = await request.post('/api/analytics/network-visit',{
    headers:{'x-forwarded-for':'198.51.100.103'},form:{handle},
  });
  expect(distinct.status()).toBe(204);
  expect((await readShop()).showroomFacts?.estimatedVisits30Days).toBe(baseline! + 2);

  await page.getByRole('button',{name:`Add to inquiry list: ${product!.name}`,exact:true}).click();
  await expect(page.getByRole('button',{name:`Added to inquiry list: ${product!.name}`,exact:true})).toBeDisabled();
  await expect(page).toHaveURL(new RegExp(`/@${handle}$`));
  await page.getByRole('link',{name:`View details: ${product!.name}`,exact:true}).click();
  await expect(page).toHaveURL(new RegExp(`product=${product!.id}$`));
  await expect(page.getByRole('heading',{name:product!.name,exact:true})).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('button',{name:`Added to inquiry list: ${product!.name}`,exact:true})).toBeDisabled();
  await testInfo.attach('example-showroom-phone',{body:await page.screenshot(),contentType:'image/png'});
});

async function signIn(page: Page, email: string, testAddress: string, dashboard: RegExp) {
  await page.context().clearCookies();
  await page.context().setExtraHTTPHeaders({'x-forwarded-for':testAddress});
  await page.goto('/login');
  const mailpit = process.env.SUQPAGE_TEST_MAILPIT_URL;
  const inbox = async () => (await (await fetch(mailpit+'/api/v1/messages')).json()).messages as
    Array<{ID:string;To?:Array<{Address:string}>;Snippet?:string}>;
  const seen = new Set((await inbox()).map(message=>message.ID));
  await page.getByLabel('Email',{exact:true}).fill(email);
  await page.getByRole('button',{name:'Continue with email'}).click();
  await expect(page.getByLabel('Six-digit code')).toBeVisible();
  let code = '';
  await expect.poll(async()=>{
    const message = (await inbox()).find(mail=>!seen.has(mail.ID)&&mail.To?.some(recipient=>recipient.Address===email));
    code = /\b\d{6}\b/.exec(message?.Snippet ?? '')?.[0] ?? '';
    return code.length;
  }).toBe(6);
  await page.getByLabel('Six-digit code').fill(code);
  await Promise.all([
    page.waitForURL(dashboard,{waitUntil:'load'}),
    page.getByRole('button',{name:'Continue',exact:true}).click(),
  ]);
}

test('FE-080 owner evidence, staff recommendation and admin approval reach the buyer map',async({page,baseURL,request},testInfo)=>{
  test.setTimeout(180_000);
  const {connectionString} = disposableBrowserTarget(baseURL);
  const db = new pg.Client({connectionString,connectionTimeoutMillis:5000,statement_timeout:5000});
  const scopedProvider = createClient(process.env.SUQPAGE_SUPABASE_URL!,process.env.SUQPAGE_SUPABASE_SERVICE_ROLE_KEY!,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const reviewerEmail = `producer-review-${randomUUID()}@example.test`;
  let fixtureBusinessId: number | undefined, reviewerId: number | undefined, authId: string | undefined;
  await db.connect();
  try {
    const shops = await db.query<{id:string;owner_email:string}>(`
      SELECT b.id,u.email owner_email FROM businesses b JOIN users u ON u.business_id=b.id
      JOIN user_access_profiles p ON p.user_id=u.id AND p.access_role='client'
      JOIN auth_identity_links l ON l.user_id=u.id AND l.provider='supabase'
      WHERE b.handle='selam-weave' AND b.is_demo=1 AND u.role='owner'`);
    expect(shops.rowCount).toBe(1);
    fixtureBusinessId = Number(shops.rows[0].id);
    await db.query('UPDATE businesses SET is_demo=0 WHERE id=$1 AND is_demo=1',[fixtureBusinessId]);

    const created = await scopedProvider.auth.admin.createUser({email:reviewerEmail,email_confirm:true});
    if (created.error || !created.data.user) throw Error('Could not provision the disposable review identity.');
    authId = created.data.user.id;
    reviewerId = Number((await db.query<{id:string}>(`
      INSERT INTO users(email,password_hash,name,role,must_change_password) VALUES($1,'fixture','Producer acceptance reviewer','admin',0) RETURNING id`,
      [reviewerEmail])).rows[0].id);
    await db.query("INSERT INTO user_access_profiles(user_id,access_role) VALUES($1,'team_member')",[reviewerId]);
    await db.query("INSERT INTO support_agent_settings(user_id,enabled,queue_scope,max_open_conversations,updated_at) VALUES($1,1,'support',8,0)",[reviewerId]);
    await db.query("INSERT INTO auth_identity_links(user_id,provider,provider_user_id,email_at_link,created_at) VALUES($1,'supabase',$2,$3,$4)",
      [reviewerId,authId,reviewerEmail,Date.now()]);

    const ownerHeading = page.getByRole('heading',{name:'Producer verification',exact:true});
    await page.setViewportSize({width:390,height:844});
    await signIn(page,shops.rows[0].owner_email,'198.51.100.79',/\/dashboard\/profile$/);
    await page.getByRole('main').getByRole('link',{name:/Producer verification/}).first().click();
    await expect(ownerHeading).toBeVisible();
    const note = 'Our synthetic workshop weaves, finishes and packs its own cotton textiles.';
    await page.getByLabel('What do you produce?').fill(note);
    await page.getByLabel('Public evidence link',{exact:true}).fill('https://example.com/local-production-evidence');
    await page.getByRole('button',{name:'Submit for verification',exact:true}).click();
    await expect(page.getByText('Submitted for review',{exact:true})).toBeVisible();
    await testInfo.attach('owner-submitted-phone',{body:await page.screenshot(),contentType:'image/png'});

    await signIn(page,reviewerEmail,'198.51.100.80',/\/dashboard\/support\?queue=support$/);
    await page.goto('/dashboard/verification');
    await expect(ownerHeading).toBeVisible();
    await page.locator(`main a[href*="case=${fixtureBusinessId}"]`).click();
    await expect(page.getByText(note)).toHaveCount(0);
    await page.getByRole('button',{name:'Claim for review',exact:true}).click();
    await expect(page.getByText(note)).toBeVisible();
    await expect(page.getByRole('button',{name:'Approve verification',exact:true})).toHaveCount(0);
    await page.getByRole('button',{name:'Recommend approval',exact:true}).click();
    await expect(page.getByText(/Waiting for administrator approval/)).toBeVisible();
    await testInfo.attach('reviewer-recommendation-phone',{body:await page.screenshot(),contentType:'image/png'});

    await page.setViewportSize({width:1440,height:960});
    await signIn(page,'admin@mirtpage.local','198.51.100.81',/\/dashboard$/);
    await page.goto('/dashboard/admin');
    const decisions = page.getByRole('heading',{name:'Producer cases awaiting approval',exact:true});
    await expect(decisions).toBeVisible();
    await decisions.locator('..').locator(`a[href*="case=${fixtureBusinessId}"]`).click();
    await expect(page.getByText(note)).toBeVisible();
    await page.getByLabel('Decision reason').fill('Production evidence matches the synthetic workshop.');
    await page.getByRole('button',{name:'Approve verification',exact:true}).click();
    await expect(page.getByText(/Verified producer ·/)).toBeVisible();
    await testInfo.attach('admin-approval-desktop',{body:await page.screenshot(),contentType:'image/png'});

    await page.context().clearCookies();
    await page.setViewportSize({width:390,height:844});
    await page.goto('/');
    await page.getByRole('searchbox',{name:'Search businesses',exact:true}).fill('Selam Weave Studio');
    const verified = page.getByRole('button',{name:/Verified producer.*Open page preview/}).first();
    await expect(verified).toBeVisible();
    await verified.press('Enter');
    await expect(page.getByRole('dialog').getByText(/Verified producer$/)).toBeVisible();
    await testInfo.attach('verified-map-phone',{body:await page.screenshot(),contentType:'image/png'});
    const response = await request.get('/api/mobile/v1/market?scope=businesses&q=selam');
    expect(response.ok()).toBe(true);
    const payload = await response.json();
    expect(payload.showrooms.find((shop:{id:number})=>shop.id===fixtureBusinessId)?.producerVerified).toBe(true);
    expect(JSON.stringify(payload)).not.toContain('local-production-evidence');
    const audit = await db.query('SELECT action FROM producer_verification_events WHERE business_id=$1 ORDER BY version',[fixtureBusinessId]);
    expect(audit.rows.map(event=>event.action)).toEqual(['submit','claim','recommend','approve']);
  } finally {
    try {
      if (fixtureBusinessId) {
        await db.query('DELETE FROM producer_verifications WHERE business_id=$1',[fixtureBusinessId]);
        await db.query("UPDATE businesses SET is_demo=1 WHERE id=$1 AND handle='selam-weave'",[fixtureBusinessId]);
      }
      if (reviewerId) await db.query('DELETE FROM users WHERE id=$1 AND email=$2',[reviewerId,reviewerEmail]);
      if (authId) await scopedProvider.auth.admin.deleteUser(authId);
    } finally { await db.end(); }
  }
});
