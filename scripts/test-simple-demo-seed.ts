import './test-demo-physical-fixtures';
import { publicContactLinks } from '../lib/business-profile-contacts';
import { inquiryHandoffs } from '../lib/product-inquiry';
import assert from 'node:assert/strict';
import { getDb, seedFixture, closeDbForTests } from './testing/postgres-fixture';
import { SEEDED_MARKETPLACE_PROFILES } from '../lib/marketplace-seed';
import { STANDALONE_DEMO_LOCATIONS } from '../lib/scale-demo-seed';
import { demoShowroomAbout } from '../lib/demo-showroom-stories';
import { parseShopPageContent } from '../lib/owner-page-domain';
import { PUBLISHED_DEMO_VIDEO_TARGETS } from '../lib/published-demo-video-targets';

async function main() {
  const db = await getDb();
  try {
    await seedFixture();
    const products = await db.prepare(`SELECT p.* FROM products p JOIN businesses b ON b.id=p.business_id
      WHERE b.handle=ANY(?::text[])`).all(Object.keys(SEEDED_MARKETPLACE_PROFILES));
    assert.ok(products.length >= 264);
    assert.ok(products.some(p => p.offering_kind === 'made_to_order'));
    assert.equal(products.filter(p=>p.offering_kind==='service').length,0);
    for (const product of products) {
      assert.ok(['standard_product', 'made_to_order'].includes(product.offering_kind));
      assert.ok(product.name && product.description && product.image_path && product.video_ref);
      assert.equal(product.highlights_json, '[]');
      assert.equal(product.quantity_unit, '');
      assert.ok(product.capacity_summary);
      assert.ok(product.supply_unit);
      assert.ok(product.minimum_order_quantity > 0 && product.maximum_order_quantity >= product.minimum_order_quantity);
      assert.equal(product.price_quantity, product.price_minor === null ? null : 1);
      assert.equal(product.minimum_order_summary, '');
      assert.equal(product.lead_time_summary, '');
    }
    assert.equal(Number((await db.prepare('SELECT COUNT(*) n FROM option_groups').get()).n), 0);
    const locations = await db.prepare(`SELECT b.handle, d.city, d.latitude, d.longitude,
      p.location_mode, p.latitude area_latitude, p.longitude area_longitude
      FROM businesses b
      JOIN business_discovery_profiles d ON d.business_id=b.id
      JOIN owner_location_proposals p ON p.business_id=b.id
      WHERE b.handle=ANY(?::text[])`).all(Object.keys(SEEDED_MARKETPLACE_PROFILES));
    assert.ok(locations.length >= 66);
    assert.ok(locations.every(p => p.location_mode === 'area' && p.area_latitude === null && p.area_longitude === null));
    for (const location of locations) {
      const expected = SEEDED_MARKETPLACE_PROFILES[location.handle];
      assert.equal(location.city, expected.city, `${location.handle} retains its assigned city`);
      assert.equal(location.latitude, expected.latitude, `${location.handle} retains its distinct area-level map latitude`);
      assert.equal(location.longitude, expected.longitude, `${location.handle} retains its distinct area-level map longitude`);
    }
    const addis = locations.filter(location => location.city === 'Addis Ababa');
    const standalone = locations.filter(location => location.handle in STANDALONE_DEMO_LOCATIONS);
    assert.equal(standalone.length, 6);
    assert.equal(new Set(standalone.map(location => location.city)).size, 6);
    // Six prior Addis examples move to their own towns. Preserve the former
    // minimum twenty distinct Addis positions, less those six deliberate moves.
    assert.ok(addis.length >= 14);
    assert.ok(new Set(addis.map(location => `${location.latitude},${location.longitude}`)).size >= 14,
      'Addis demo showrooms keep the distinct approximate map positions supplied by their fixtures instead of one city-center stack');
    const pages = await db.prepare(`
      SELECT b.handle, b.is_demo, p.content_json, d.content_json AS draft_json
      FROM owner_page_publications p
      JOIN businesses b ON b.id = p.business_id
      JOIN owner_page_drafts d ON d.business_id = b.id
    `).all();
    assert.equal(pages.length,66);
    assert.equal(new Set(pages.map(page => JSON.parse(page.content_json).about)).size, 66);
    for (const page of pages) {
      assert.equal(page.is_demo, 1);
      const profile = parseShopPageContent(JSON.parse(page.content_json));
      assert.equal(profile.about, demoShowroomAbout(page.handle));
      assert.equal(profile.publicLicense,undefined);
      assert.ok(profile.productionCapacity);
      assert.equal(profile.showEstimatedVisits,true);
      assert.equal(parseShopPageContent(JSON.parse(page.draft_json)).about, profile.about);
      const contacts = JSON.parse(page.content_json).contacts;
      assert.deepEqual(publicContactLinks(contacts).map(link=>link.kind),['phone','email','website','whatsapp']);
      assert.match(contacts.email,/@example\.invalid$/);
      assert.match(contacts.phone,/^\+447700900\d{3}$/);
      assert.match(contacts.whatsapp,/^\+447700900\d{3}$/);
      assert.equal(contacts.website,'https://example.invalid/');
      for(const key of ['telegram','tiktok','instagram','facebook']) assert.equal(contacts[key],'','Fake demo handles must not point at real social accounts');
      assert.deepEqual(inquiryHandoffs(contacts,'Demo inquiry').map(link=>link.kind),['whatsapp','phone']);
    }
    const publishedStories = PUBLISHED_DEMO_VIDEO_TARGETS.map(([, handle]) => demoShowroomAbout(handle, 'published'));
    assert.equal(new Set(publishedStories).size, 66);
    for (const story of [...publishedStories, ...pages.map(page => demoShowroomAbout(page.handle))]) {
      const paragraphs = story.split('\n\n');
      assert.equal(paragraphs.length, 2);
      assert.ok(paragraphs.every(paragraph => paragraph.split(/\s+/).length >= 30));
      assert.ok(story.length <= 2500, 'Leaves room for the simulator update');
      assert.doesNotMatch(story, /\b(?:test fixture|seed data|fictional)\b/i);
    }
    assert.match(demoShowroomAbout('demo-sheger-rebar-works'), /\bgate\b/);
    assert.match(demoShowroomAbout('demo-sheger-rebar-works', 'published'), /\bstirrups\b/);
    assert.throws(() => demoShowroomAbout('constructor'), /Missing About story/);
    const coverage = await db.prepare(`SELECT b.id,
      EXISTS(SELECT 1 FROM users u JOIN user_access_profiles a ON a.user_id=u.id WHERE u.business_id=b.id AND a.access_role='client') owner,
      EXISTS(SELECT 1 FROM inquiries i JOIN inquiry_items item ON item.inquiry_id=i.id WHERE i.business_id=b.id) inquiry,
      EXISTS(SELECT 1 FROM support_conversations c JOIN support_messages m ON m.conversation_id=c.id WHERE c.business_id=b.id) support,
      EXISTS(SELECT 1 FROM showroom_visits v WHERE v.business_id=b.id) insights
      FROM businesses b WHERE b.handle=ANY(?::text[])`).all(Object.keys(SEEDED_MARKETPLACE_PROFILES));
    assert.equal(coverage.length,66);
    assert.ok(coverage.every(row=>row.owner && row.inquiry && row.support && row.insights), 'Every demo demonstrates its owner dashboard');
    console.log('PASS 66 demos: About stories, simple offerings, area locations, owner accounts, inquiry items, support history and insights.');
  } finally { await closeDbForTests(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
