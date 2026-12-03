import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Client } from 'pg';
import { exampleShowroomAccent } from '../lib/demo-showroom-accents';
import { exampleOrderFacts, exampleShowroomFacts } from '../lib/demo-showroom-facts-fixture';
import { SEEDED_FEATURED_HANDLES } from '../lib/marketplace-seed';
import { PUBLISHED_DEMO_VIDEO_TARGETS } from '../lib/published-demo-video-targets';
import { SCALE_DEMO_BUSINESSES } from '../lib/scale-demo-seed';

const REVIEW_DRAFT = 'demo-suqpage-play-review';
const ACTION = 'demo.showroom_facts_refreshed';
type ProductRow = {
  id: number; name: string; slug: string; unit: string; kind: string; currency: string;
  price: number | null; capacity: string;
};
type ShowroomRow = {id: number; handle: string; status: string; products: ProductRow[]};

export const exampleShowroomInventorySql = `
  SELECT b.id, b.handle, b.status,
    (SELECT jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'slug',p.slug,
      'unit',p.quantity_unit,'kind',p.offering_kind,'currency',p.currency,
      'price',p.price_minor,'capacity',p.capacity_summary) ORDER BY p.id)
      FROM products p WHERE p.business_id=b.id AND p.is_published=1 AND p.offering_kind<>'service') AS products
  FROM businesses b WHERE b.is_demo=1 ORDER BY b.handle
`;

function plan(rows: ShowroomRow[], target: 'local' | 'hosted') {
  const active = rows.filter(row => row.status === 'active');
  const allowed = new Set(target === 'local' ? [...SEEDED_FEATURED_HANDLES, ...SCALE_DEMO_BUSINESSES.map(business => business.handle)]
    : PUBLISHED_DEMO_VIDEO_TARGETS.map(([, handle]) => handle));
  const byHandle = new Map(active.map(row => [row.handle, row]));
  assert.deepEqual([...byHandle.keys()].sort(), [...allowed].sort(), 'The active sample roster changed.');
  if (target === 'hosted') {
    for (const [id, handle, , products] of PUBLISHED_DEMO_VIDEO_TARGETS) {
      const row = byHandle.get(handle);
      assert.equal(row?.id, id, handle);
      assert.deepEqual(row?.products.map(({id,name}) => [id,name]), products, handle);
    }
    const review = rows.find(row => row.handle === REVIEW_DRAFT);
    assert.ok(review?.status === 'draft' && review.products?.length === 3, 'Review draft identity changed.');
    active.push(review);
  }
  return active.map(row => {
    assert.equal(row.products?.length, row.status === 'draft' ? 3 : 4, row.handle);
    return {
      ...row,
      products: row.products.map(product => {
        assert.equal(product.currency, 'ETB', row.handle);
        return {...product, ...exampleOrderFacts(row.handle, {
          name: product.name, kind: product.kind, quantityUnit: product.unit,
          priceMinor: product.price, capacitySummary: product.capacity,
        })};
      }),
      ...exampleShowroomFacts(row.handle),
      ...(row.status === 'active' ? {accentColor: exampleShowroomAccent(row.handle)} : {}),
    };
  });
}

export function exampleShowroomRefreshSql(rows: ShowroomRow[], target: 'local' | 'hosted') {
  const manifest = JSON.stringify(plan(rows,target));
  assert.ok(!manifest.includes('$example_manifest$'));
  return `DO $refresh_example_showrooms$
DECLARE
  manifest jsonb := $example_manifest$${manifest}$example_manifest$::jsonb;
  sample jsonb;
  offering jsonb;
  b businesses%ROWTYPE;
  d owner_page_drafts%ROWTYPE;
  publication owner_page_publications%ROWTYPE;
  catalog_version published_catalog_versions%ROWTYPE;
  enrollment demo_simulator_enrollments%ROWTYPE;
  item products%ROWTYPE;
  terms jsonb;
  profile jsonb;
  previous_products jsonb;
  new_draft jsonb;
  new_publication jsonb;
  revised_catalog jsonb;
  public_change boolean;
  product_change boolean;
  changed boolean;
  next_content_version integer;
  next_draft_version integer;
  next_revision integer;
  applied_at bigint := (extract(epoch FROM clock_timestamp()) * 1000)::bigint;
BEGIN
  PERFORM set_config('search_path','public',true);
  PERFORM set_config('lock_timeout','3000',true);
  PERFORM pg_advisory_xact_lock(6870619271382);
  IF NOT EXISTS (SELECT 1 FROM schema_migrations WHERE version=88) OR
     EXISTS (SELECT 1 FROM demo_simulator_control WHERE enabled<>0) THEN
    RAISE EXCEPTION 'Expected showroom facts schema and an idle demo simulator';
  END IF;
  IF (SELECT count(*) FROM businesses WHERE is_demo=1 AND status='active') <>
     (SELECT count(*) FROM jsonb_array_elements(manifest) m WHERE m->>'status'='active') THEN
    RAISE EXCEPTION 'The active example roster changed';
  END IF;

  FOR sample IN SELECT value FROM jsonb_array_elements(manifest) LOOP
    SELECT * INTO d FROM owner_page_drafts WHERE business_id=(sample->>'id')::bigint FOR UPDATE;
    SELECT * INTO b FROM businesses WHERE id=(sample->>'id')::bigint AND handle=sample->>'handle'
      AND is_demo=1 AND status=sample->>'status' FOR UPDATE;
    IF b.id IS NULL OR d.business_id IS NULL THEN
      RAISE EXCEPTION 'Example identity or draft changed for %',sample->>'handle';
    END IF;
    SELECT * INTO publication FROM owner_page_publications WHERE business_id=b.id ORDER BY revision DESC LIMIT 1 FOR SHARE;
    SELECT * INTO catalog_version FROM published_catalog_versions WHERE business_id=b.id AND content_version=b.content_version FOR SHARE;
    SELECT * INTO enrollment FROM demo_simulator_enrollments WHERE business_id=b.id FOR UPDATE;
    IF (b.status='active' AND (publication.content_json IS NULL OR catalog_version.snapshot_json IS NULL)) OR
       (b.status='draft' AND publication.revision IS NOT NULL) THEN
      RAISE EXCEPTION 'Unexpected example publication state for %',b.handle;
    END IF;
    IF (SELECT count(*) FROM products WHERE business_id=b.id AND is_published=1 AND offering_kind<>'service') <>
      jsonb_array_length(sample->'products') THEN RAISE EXCEPTION 'Example catalog size changed for %',b.handle; END IF;

    profile := jsonb_build_object('productionCapacity',sample->>'productionCapacity','showEstimatedVisits',true);
    new_draft := (d.content_json::jsonb - 'publicLicense') || profile;
    new_publication := (publication.content_json::jsonb - 'publicLicense') || profile;
    IF sample ? 'accentColor' THEN
      IF coalesce(new_draft->>'accentColor','') !~ '^#[0-9a-fA-F]{6}$' THEN
        new_draft := new_draft || jsonb_build_object('accentColor',CASE WHEN (new_publication->>'accentColor') ~ '^#[0-9a-fA-F]{6}$'
          THEN new_publication->>'accentColor' ELSE sample->>'accentColor' END);
      END IF;
      IF coalesce(new_publication->>'accentColor','') !~ '^#[0-9a-fA-F]{6}$' THEN
        new_publication := new_publication || jsonb_build_object('accentColor',new_draft->>'accentColor');
      END IF;
    END IF;
    public_change := publication.revision IS NOT NULL AND new_publication IS DISTINCT FROM publication.content_json::jsonb;
    changed := new_draft IS DISTINCT FROM d.content_json::jsonb OR public_change;
    product_change := false;
    revised_catalog := catalog_version.snapshot_json::jsonb;
    previous_products := '{}'::jsonb;

    FOR offering IN SELECT value FROM jsonb_array_elements(sample->'products') LOOP
      SELECT * INTO item FROM products WHERE id=(offering->>'id')::bigint AND business_id=b.id
       AND name=offering->>'name' AND slug=offering->>'slug' AND currency='ETB'
       AND price_minor IS NOT DISTINCT FROM (offering->>'price')::bigint
       AND quantity_unit=offering->>'unit' AND offering_kind=offering->>'kind' AND is_published=1 FOR UPDATE;
      IF item.id IS NULL THEN RAISE EXCEPTION 'Example item changed for %',b.handle; END IF;
      terms := jsonb_build_object('supplyUnit',offering->>'supplyUnit',
        'minimumOrderQuantity',(offering->>'minimumOrderQuantity')::int,
        'maximumOrderQuantity',(offering->>'maximumOrderQuantity')::int,'priceQuantity',(offering->>'priceQuantity')::int);
      previous_products := previous_products || jsonb_build_object(item.id::text, jsonb_build_object(
        'supply_unit',item.supply_unit,'minimum_order_quantity',item.minimum_order_quantity,
        'maximum_order_quantity',item.maximum_order_quantity,'price_quantity',item.price_quantity,
        'capacity_summary',item.capacity_summary));
      IF ROW(item.supply_unit,item.minimum_order_quantity,item.maximum_order_quantity,item.price_quantity,item.capacity_summary)
        IS DISTINCT FROM ROW(offering->>'supplyUnit',(offering->>'minimumOrderQuantity')::int,
          (offering->>'maximumOrderQuantity')::int,(offering->>'priceQuantity')::int,offering->>'capacitySummary') THEN
        UPDATE products SET supply_unit=offering->>'supplyUnit',minimum_order_quantity=(offering->>'minimumOrderQuantity')::int,
          maximum_order_quantity=(offering->>'maximumOrderQuantity')::int,price_quantity=(offering->>'priceQuantity')::int,
          capacity_summary=offering->>'capacitySummary' WHERE id=item.id AND business_id=b.id;
        product_change := true;
        IF revised_catalog IS NOT NULL THEN
          IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(revised_catalog->'products') j WHERE j->>'key'='product-'||item.id::text) THEN
            RAISE EXCEPTION 'Reviewed example item is missing from retained catalog for %',b.handle;
          END IF;
          revised_catalog := jsonb_set(revised_catalog,'{products}',(
            SELECT jsonb_agg(CASE WHEN j->>'key'='product-'||item.id::text
              THEN j || jsonb_build_object('orderTerms',terms,'capacitySummary',offering->>'capacitySummary') ELSE j END ORDER BY n)
            FROM jsonb_array_elements(revised_catalog->'products') WITH ORDINALITY items(j,n)
          ));
        END IF;
      END IF;
    END LOOP;

    IF NOT changed AND NOT product_change THEN CONTINUE; END IF;
    next_content_version := b.content_version + product_change::integer;
    next_draft_version := d.version + (new_draft IS DISTINCT FROM d.content_json::jsonb)::integer;
    next_revision := coalesce(publication.revision,0) + public_change::integer;
    IF product_change THEN
      UPDATE businesses SET content_version=next_content_version WHERE id=b.id AND is_demo=1;
      IF revised_catalog IS NOT NULL THEN
        INSERT INTO published_catalog_versions(business_id,content_version,snapshot_json,change_kind,actor_user_id)
          VALUES (b.id,next_content_version,revised_catalog::text,'publication',NULL);
      END IF;
    END IF;
    IF next_draft_version<>d.version THEN
      UPDATE owner_page_drafts SET content_json=new_draft::text,version=next_draft_version,updated_at=applied_at WHERE business_id=b.id;
    END IF;
    IF public_change THEN
      INSERT INTO owner_page_publications(business_id,revision,draft_version,content_json,action,published_by,published_at)
      VALUES(b.id,next_revision,
        CASE WHEN publication.draft_version=d.version AND publication.content_json::jsonb=d.content_json::jsonb
          THEN next_draft_version ELSE publication.draft_version END,
        new_publication::text,'publish',publication.published_by,applied_at);
    END IF;
    INSERT INTO audit_logs(user_id,business_id,action,detail,ip_hash)
    VALUES(NULL,b.id,'${ACTION}',jsonb_build_object(
      'handle',b.handle,'contentVersion',next_content_version,'draftVersion',next_draft_version,
      'pageRevision',next_revision,'previousContentVersion',b.content_version,
      'previousDraftVersion',d.version,'previousDraftUpdatedAt',d.updated_at,
      'previousPageRevision',publication.revision,'expectedHash',enrollment.expected_hash,
      'draftAccentChanged',(new_draft->'accentColor') IS DISTINCT FROM (d.content_json::jsonb->'accentColor'),
      'previousProducts',previous_products,'previousDraftFacts',(
        SELECT coalesce(jsonb_object_agg(key,value),'{}'::jsonb)
        FROM jsonb_each(d.content_json::jsonb) WHERE key IN ('publicLicense','productionCapacity','showEstimatedVisits','accentColor')
      )
    )::text,'');
  END LOOP;
END
$refresh_example_showrooms$;
`;
}

async function main() {
  const [mode, input, output] = process.argv.slice(2);
  if (mode === '--prepare-hosted' && input && output) {
    const {rows} = JSON.parse(fs.readFileSync(input,'utf8')) as {rows: ShowroomRow[]};
    fs.writeFileSync(output,exampleShowroomRefreshSql(rows,'hosted'),{mode:0o600,flag:'wx'});
    console.log('Prepared the reviewed hosted example cohort and existing private review draft.');
    return;
  }
  if (!['--local','--local-apply'].includes(mode) || input) throw new Error('Choose --local, --local-apply, or --prepare-hosted with inventory and output paths.');
  const connectionString = process.env.SUQPAGE_POSTGRES_DIRECT_URL;
  const url = new URL(connectionString ?? '');
  assert.ok(['127.0.0.1','localhost','[::1]'].includes(url.hostname) && ['54322','57322'].includes(url.port) &&
    url.pathname === '/postgres' && !url.searchParams.has('options'),'An AfricMade loopback development provider is required.');
  const client = new Client({connectionString});
  await client.connect();
  try {
    const {rows} = await client.query<ShowroomRow>(exampleShowroomInventorySql);
    const sql = exampleShowroomRefreshSql(rows,'local');
    if (mode === '--local-apply') await client.query(sql);
    console.log(`${mode === '--local' ? 'Validated' : 'Refreshed'} ${rows.filter(row => row.status === 'active').length} local example showrooms.`);
  } finally { await client.end(); }
}

if (process.argv[1]?.endsWith('reseed-example-showrooms.ts')) {
  main().catch(error => {console.error(error instanceof Error ? error.message : 'Example showroom refresh failed.');process.exitCode=1;});
}
