import {expect, test} from './fixtures';
import {disposableBrowserTarget} from './disposable-target';
import type {Market, Shop} from '@africmade/contracts';
import type {Page} from '@playwright/test';
import pg from 'pg';

type InquirySelection = {shop: Shop; itemId: number; name: string};

test('a buyer can request one quote per shop and retry a lost receipt without duplicating it', async ({page, request, baseURL}) => {
  await page.setViewportSize({width: 390, height: 844});
  const chosen: InquirySelection[] = [];
  const scanned = new Map<string, Shop>();
  for (let batch = 1; chosen.length < 2; batch++) {
    const response = await request.get('/api/mobile/v1/market?scope=products&page=' + batch);
    expect(response.ok()).toBe(true);
    const market: Market = await response.json();
    for (const listing of market.items) {
      if (chosen.some(entry => entry.shop.handle === listing.handle)) continue;
      if (!scanned.has(listing.handle)) {
        const snapshot = await request.get('/api/mobile/v1/shops/' + encodeURIComponent(listing.handle));
        expect(snapshot.ok()).toBe(true);
        scanned.set(listing.handle, await snapshot.json());
      }
      const shop = scanned.get(listing.handle)!;
      const item = shop.products.find(p => p.id === listing.id);
      if (shop.isDemo && item && ['available', 'limited'].includes(item.availability) && item.options.every(o => o.values.length === 1)) {
        chosen.push({shop, itemId: item.id, name: item.name});
      }
      if (chosen.length === 2) break;
    }
    if (batch >= market.pages) break;
  }
  expect(chosen).toHaveLength(2);
  const {connectionString} = disposableBrowserTarget(baseURL);
  const client = new pg.Client({connectionString, connectionTimeoutMillis: 5000, statement_timeout: 5000});
  await client.connect();
  const realShopFixture = chosen[1].shop;
  let changed = false;
  try {
    // Use a runner-owned example as the second recipient to exercise the real-shop copy.
    const result = await client.query('UPDATE businesses SET is_demo=0 WHERE id=$1 AND handle=$2 AND is_demo=1', [realShopFixture.id, realShopFixture.handle]);
    changed = result.rowCount === 1;
    expect(changed).toBe(true);
    realShopFixture.isDemo = false;

    await verifyGroupedInquiry(page, chosen);
  } finally {
    try {
      if (changed) await client.query('UPDATE businesses SET is_demo=1 WHERE id=$1 AND handle=$2 AND is_demo=0', [realShopFixture.id, realShopFixture.handle]);
    } finally {
      await client.end();
    }
  }
});

async function verifyGroupedInquiry(page: Page, chosen: InquirySelection[]) {
  await page.goto('/?view=search');
  for (const {shop, name} of chosen) {
    await page.getByRole('searchbox', {name: 'Search products', exact: true}).fill(name);
    const card = page.locator('article.discovery-product-card').filter({hasText: shop.name}).filter({hasText:name}).first();
    await expect(card.getByText('Example business',{exact:true})).toHaveCount(shop.isDemo ? 1 : 0);
    await card.getByRole('button', {name: 'Add to inquiry list', exact: true}).click();
    await expect(card.getByRole('status')).toHaveText('Added to inquiry list.');
  }
  await page.reload();
  await page.locator('[data-inquiry-floating]').click();
  const dialog = page.getByRole('dialog', {name:'Inquiry list',exact:true});
  for (const {shop, name} of chosen) {
    const region = dialog.getByRole('region', {name:shop.name});
    await expect(region).toContainText(name);
    await expect(region.getByText('Example business · Practice inquiry',{exact:true})).toHaveCount(shop.isDemo ? 1 : 0);
  }

  const receipts: Array<{shop:number; id:number; key:string}> = [];
  await page.route('**/api/inquiries',async route=>{
    const body=route.request().postDataJSON();
    const recipient=chosen.find(entry=>entry.shop.id===body.businessId);
    expect(body.items.map((line:{productId:number})=>line.productId)).toEqual([recipient!.itemId]);
    const result=await route.fetch();
    expect(result.ok()).toBe(true);
    const receipt=await result.json();
    expect(receipt.status).toBe('received');
    receipts.push({shop:body.businessId,id:receipt.inquiryId,key:body.idempotencyKey});
    if(receipts.length===2)await route.abort('failed');
    else await route.fulfill({response:result});
  });
  const send=dialog.getByRole('button',{name:'Send to business inboxes',exact:true});
  await send.click();
  await dialog.getByLabel('Your name').fill('Acceptance quote buyer');
  await dialog.getByLabel('Phone number').fill('+12025550143');
  await send.click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByRole('region')).toHaveCount(1);
  await send.click();
  await expect(dialog.getByRole('button',{name:'Continue browsing'})).toBeVisible();
  for (const {shop} of chosen) {
    const receipt = shop.isDemo ? `Practice inquiry sent to ${shop.name}.` : `Inquiry sent to ${shop.name}`;
    await expect(dialog.getByText(receipt,{exact:true})).toBeVisible();
    const stored = receipts.find(item=>item.shop===shop.id);
    expect(stored).toBeDefined();
    await expect(dialog.getByText('INQ-'+stored!.id,{exact:true})).toBeVisible();
  }
  expect(receipts).toHaveLength(3);
  expect(receipts[2]).toEqual(receipts[1]);
  expect(new Set(receipts.map(r=>r.id)).size).toBe(2);
}
