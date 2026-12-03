import { hasOrderTerms, persistedOrderTerms, storedOrderTerms } from "./offering-terms";
import { productMedia, updateLegacyMedia } from "./product-media";
import {runtimeCategoryExampleVideo} from "./category-starter-runtime";
import { canMaintainBasicProducts } from "./capabilities";
import { runtimeBusinessById, runtimeCatalogByBusinessId, runtimeHasRetainedPublication } from "./catalog-runtime";
import { productUpkeepEnabled } from "./config";
import { ProductUpkeepError, type BasicProductCommand } from "./product-upkeep-domain";
import {validateProductUpkeepBatch, type BatchProductUpkeepPort, type ProductBatchMember, type StagedProductImage, type ProductUpkeepResult} from "./product-upkeep";
import { catalogToRevisionSnapshotV4,processVideoPolicyForCatalog } from "./revision-v4-defaults";
import { requireRevisionSnapshotV4 } from "./revision-v4-domain";
import { runtimeAll, runtimeGet, runtimeRun, runtimeTransaction } from "./runtime-sql";
import { SHOWROOM_COMPONENT_BANK_LATEST } from "./showroom-bank-release";
import { parseOfferingHighlightsJson } from "./offering-presentation";
import type { Product, SessionUser } from "./types";
import { isPublicProduct } from "./offerings";
import { readOrderScope } from "./order-scope";
import { currentBusinessAuthority } from './staff-business-authority';
import { approvedDemoVideo } from './video/demo-video-catalog';

type StoredCommand = {
  payload_hash: string;
  result_product_id: number;
  result_content_version: number;
};

const slugBase = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || "product";

async function uniqueSlug(businessId: number, name: string) {
  const base = slugBase(name);
  for (let suffix = 0; suffix < 1000; suffix += 1) {
    const candidate = suffix ? `${base}-${suffix + 1}` : base;
    if (!(await runtimeGet("SELECT 1 FROM products WHERE business_id=? AND slug=?", [businessId, candidate]))) return candidate;
  }
  throw new ProductUpkeepError("A unique product address could not be created.", 409, "slug_conflict");
}

async function authorize(user: SessionUser, command: BasicProductCommand, lock=false) {
  if (!productUpkeepEnabled()) {
    throw new ProductUpkeepError("Product upkeep is temporarily disabled.", 503, "feature_disabled");
  }
  const authority=await currentBusinessAuthority(user,command.businessId,lock);
  if (!authority || !canMaintainBasicProducts(user, command.businessId, authority==='staff')) {
    throw new ProductUpkeepError("You cannot maintain products for this business.", 403, "forbidden");
  }
  const business = await runtimeBusinessById(command.businessId);
  if (!business) throw new ProductUpkeepError("Business not found.", 404, "not_found");
  if (user.access_role !== "client" && !command.serviceNote) {
    throw new ProductUpkeepError("Add a short customer-service note for this staff update.", 400, "service_note_required");
  }
  return business;
}

async function validateStructure(command: BasicProductCommand) {
  if (command.categoryId && !(await runtimeGet(
    "SELECT 1 FROM categories WHERE id=? AND business_id=?",
    [command.categoryId, command.businessId],
  ))) {
    throw new ProductUpkeepError("Category not found for this business.", 404, "structure_not_found");
  }
}

async function validateProspectiveSnapshot(command: BasicProductCommand, imageRef: string, slug?: string) {
  const catalog = await runtimeCatalogByBusinessId(command.businessId, true);
  if (!catalog) throw new ProductUpkeepError("Business catalog not found.", 404, "not_found");
  const snapshot = catalogToRevisionSnapshotV4(catalog);
  const categoryKey = command.categoryId ? `category-${command.categoryId}` : null;
  if (command.kind === "create") {
    snapshot.products.push({
      key: `pending-${command.idempotencyKey}`,
      collectionKey: null,
      categoryKey,
      name: command.name,
      slug: slug!,
      eyebrow: "",
      description: command.description,
      imageRef,
      ...(command.media ? {media:command.media} : {}),
      videoRef: command.videoRef,
      priceMinor: command.priceMinor,
      currency: "ETB",
      quantityUnit: command.quantityUnit,
      highlights: command.highlights,
      availability: command.availability,
      offeringKind: command.offeringKind,
      quantityMode: command.quantityMode,
      orderScope: command.orderScope,
      ...(command.orderTerms && hasOrderTerms(command.orderTerms) ? { orderTerms: command.orderTerms } : {}),
      capacitySummary: command.capacitySummary,
      minimumOrderSummary: command.minimumOrderSummary,
      leadTimeSummary: command.leadTimeSummary,
      published: command.isPublished ?? true,
      sortOrder: snapshot.products.reduce((maximum, product) => Math.max(maximum, product.sortOrder), -1) + 1,
      optionGroups: command.optionGroups ?? [],
    });
  } else {
    const product = snapshot.products.find((entry) => entry.key === `product-${command.productId}`);
    if (!product) throw new ProductUpkeepError("Product not found.", 404, "not_found");
    Object.assign(product, {
      ...(command.optionGroups !== undefined ? { optionGroups: command.optionGroups } : {}),
      ...(command.isPublished !== undefined ? { published: command.isPublished } : {}),
      ...(!command.preserveMetadata ? { collectionKey: null } : {}),
      categoryKey,
      name: command.name,
      description: command.description,
      imageRef,
      ...(command.media ? {media:command.media} : {}),
      videoRef: command.videoRef,
      priceMinor: command.priceMinor,
      currency: "ETB",
      quantityUnit: command.quantityUnit,
      highlights: command.highlights,
      availability: command.availability,
      offeringKind: command.offeringKind,
      quantityMode: command.quantityMode,
      orderScope: command.orderScope,
      orderTerms: command.orderTerms && hasOrderTerms(command.orderTerms) ? command.orderTerms : undefined,
      capacitySummary: command.capacitySummary,
      minimumOrderSummary: command.minimumOrderSummary,
      leadTimeSummary: command.leadTimeSummary,
    });
  }
  requireRevisionSnapshotV4(snapshot, SHOWROOM_COMPONENT_BANK_LATEST,processVideoPolicyForCatalog(catalog));
}

async function publishOne(user: SessionUser, command: BasicProductCommand, stagedImage: StagedProductImage | null,
  payloadHash: string, stagedGallery: StagedProductImage[] = [], batch = false): Promise<ProductUpkeepResult> {
    return runtimeTransaction(async () => {
      await authorize(user, command, true);
      const locked=await runtimeRun("UPDATE businesses SET content_version=content_version WHERE id=?",[command.businessId]);
      if(!locked.changes)throw new ProductUpkeepError("Business not found.",404,"not_found");
      const duplicate = await runtimeGet<StoredCommand>(
        "SELECT payload_hash,result_product_id,result_content_version FROM product_upkeep_commands WHERE business_id=? AND idempotency_key=?",
        [command.businessId, command.idempotencyKey],
      );
      if (duplicate) {
        if (duplicate.payload_hash !== payloadHash) {
          throw new ProductUpkeepError("This product form was already used for different content. Refresh and try again.", 409, "idempotency_conflict");
        }
        return { productId: duplicate.result_product_id, contentVersion: duplicate.result_content_version, duplicate: true };
      }

      const business = await authorize(user, command, true);
      if (business.content_version !== command.expectedContentVersion) {
        throw new ProductUpkeepError("The showroom changed while this form was open. Refresh and review the latest version.", 409, "stale_version");
      }
      const existing = command.kind === "update"
        ? await runtimeGet<Product & { highlights_json: string }>("SELECT * FROM products WHERE id=? AND business_id=?", [command.productId, command.businessId])
        : null;
      if (command.kind === "update" && !existing) throw new ProductUpkeepError("Product not found.", 404, "not_found");
      if (command.preserveOfferingKind) {
        if (!existing || !isPublicProduct(existing)) throw new ProductUpkeepError("Choose Ready to ship or Made to order for this product.", 400, "invalid_product_kind");
        command = { ...command, offeringKind: existing.offering_kind };
      }
      if (command.preserveMetadata) {
        // Resolve under the tenant/version lock; never trust a hidden browser snapshot.
        command = { ...command, optionGroups: undefined, isPublished: command.updateListingState ? command.isPublished : undefined,
          availability: command.updateListingState ? command.availability : existing?.availability ?? "available",
          offeringKind: command.offeringKind,
          quantityMode: existing?.quantity_mode ?? "optional",
          categoryId: existing?.category_id ?? null,
          orderScope: command.updateSellingFacts ? command.orderScope : readOrderScope(existing?.order_scope),
          quantityUnit: command.updateSellingFacts ? command.quantityUnit : existing?.quantity_unit ?? "",
          highlights: command.updateSellingFacts ? command.highlights : parseOfferingHighlightsJson(existing?.highlights_json),
          capacitySummary: command.updateSellingFacts ? command.capacitySummary : existing?.capacity_summary ?? "",
          minimumOrderSummary: command.updateSellingFacts ? command.minimumOrderSummary : existing?.minimum_order_summary ?? "",
          leadTimeSummary: command.updateSellingFacts ? command.leadTimeSummary : existing?.lead_time_summary ?? "",
        };
      }
      const orderTerms = { ...(command.orderTerms ?? storedOrderTerms(existing)) };
      // Older clients can clear a price without sending the new price basis.
      if (command.priceMinor === null) orderTerms.priceQuantity = null;
      command = { ...command, orderTerms };
      const orderTermValues = persistedOrderTerms(orderTerms);
      await validateStructure(command);
      let imageRef = command.imageAction === "replace"
        ? stagedImage!.imageRef
        : command.imageAction === "remove" ? "" : existing?.image_path || "";
      let media = command.media ?? updateLegacyMedia(existing || null, imageRef, command.videoRef);
      if (media.some(item => item.kind === "video" && item.ref.startsWith("demo:") &&
        (!business.is_demo || !approvedDemoVideo(item.ref,command.businessId)))) {
        throw new ProductUpkeepError("Use a public video link for this business.", 400, "demo_video_forbidden");
      }
      const currentVideos = existing ? productMedia(existing).filter(item => item.kind === "video").map(item => item.ref) : [];
      if (!existing && !media.some(item => item.kind === "video")) {
        const exampleVideo = await runtimeCategoryExampleVideo(command.businessId);
        if (exampleVideo) media = [...media, {kind:"video", ref:exampleVideo}];
      }
      const ownedImages = new Set([
        ...(existing ? productMedia(existing).filter(item=>item.kind==='image').map(item=>item.ref) : []),
        ...(stagedImage ? [stagedImage.imageRef] : []), ...stagedGallery.map(image=>image.imageRef),
      ]);
      if (media.some(item=>item.kind==='image' && !ownedImages.has(item.ref))) throw new ProductUpkeepError("Choose photos belonging to this product.",403,"foreign_media");
      if (stagedGallery.some(image=>!media.some(item=>item.kind==='image' && item.ref===image.imageRef))) throw new ProductUpkeepError("An uploaded photo is missing from the gallery.");
      imageRef = media.find(item=>item.kind==='image')?.ref || '';
      command = {...command,media,videoRef:media.find(item=>item.kind==='video')?.ref || ''};
      const slug = command.kind === "create" ? await uniqueSlug(command.businessId, command.name) : undefined;
      await validateProspectiveSnapshot(command, imageRef, slug);

      if (!batch) {
        const currentCatalog = (await runtimeCatalogByBusinessId(command.businessId, true))!;
        await runtimeRun(
          `INSERT INTO published_catalog_versions(business_id,content_version,snapshot_json,change_kind,actor_user_id)
           VALUES(?,?,?,'baseline',?) ON CONFLICT (business_id,content_version) DO NOTHING`,
          [command.businessId, business.content_version, JSON.stringify(catalogToRevisionSnapshotV4(currentCatalog)), user.id],
        );
      }

      let productId: number;
      if (command.kind === "create") {
        const order = await runtimeGet<{ next_order: number }>(
          "SELECT COALESCE(MAX(sort_order),-1)+1 next_order FROM products WHERE business_id=?",
          [command.businessId],
        );
        const inserted = await runtimeGet<{ id: number }>(
          `INSERT INTO products(
            business_id,collection_id,category_id,name,slug,eyebrow,description,image_path,
            availability,offering_kind,quantity_mode,capacity_summary,minimum_order_summary,
            lead_time_summary,video_ref,price_minor,currency,quantity_unit,highlights_json,order_scope,is_published,sort_order,
            supply_unit,minimum_order_quantity,maximum_order_quantity,price_quantity
          ) VALUES(?,NULL,?,?,?,'',?,?,?,?,?,?,?,?,?,?,'ETB',?,?,?,1,?,?,?,?,?) RETURNING id`,
          [command.businessId, command.categoryId, command.name, slug!, command.description, imageRef,
            command.availability, command.offeringKind, command.quantityMode, command.capacitySummary,
            command.minimumOrderSummary, command.leadTimeSummary, command.videoRef, command.priceMinor,
            command.quantityUnit, JSON.stringify(command.highlights), command.orderScope, Number(order?.next_order || 0), ...orderTermValues],
        );
        productId = inserted!.id;
      } else {
        productId = existing!.id;
        const changed = await runtimeRun(
          `UPDATE products SET collection_id=CASE WHEN ?=1 THEN collection_id ELSE NULL END,category_id=?,name=?,description=?,image_path=?,
            availability=?,offering_kind=?,quantity_mode=?,capacity_summary=?,minimum_order_summary=?,
            lead_time_summary=?,video_ref=?,price_minor=?,currency='ETB',quantity_unit=?,highlights_json=?,order_scope=?,
            supply_unit=?,minimum_order_quantity=?,maximum_order_quantity=?,price_quantity=?
           WHERE id=? AND business_id=?`,
          [Number(Boolean(command.preserveMetadata)), command.categoryId, command.name, command.description, imageRef, command.availability,
            command.offeringKind, command.quantityMode, command.capacitySummary, command.minimumOrderSummary,
            command.leadTimeSummary, command.videoRef, command.priceMinor, command.quantityUnit,
            JSON.stringify(command.highlights), command.orderScope, ...orderTermValues, productId, command.businessId],
        );
        if (changed.changes !== 1) throw new ProductUpkeepError("The product changed while saving.", 409, "write_conflict");
      }

      await runtimeRun("UPDATE products SET media_json=? WHERE id=? AND business_id=?",[JSON.stringify(media),productId,command.businessId]);
      if (command.isPublished !== undefined) await runtimeRun("UPDATE products SET is_published=? WHERE id=? AND business_id=?", [Number(command.isPublished), productId, command.businessId]);
      if (command.optionGroups !== undefined) {
        const previous = await runtimeAll<{id:number;name:string}>("SELECT id,name FROM option_groups WHERE product_id=?", [productId]);
        for (const group of previous) if (!command.optionGroups.some(next => next.name === group.name)) await runtimeRun("DELETE FROM option_groups WHERE id=? AND product_id=?", [group.id, productId]);
        for (const [index, group] of command.optionGroups.entries()) {
          let groupId = previous.find(old => old.name === group.name)?.id;
          if (!groupId) groupId = (await runtimeGet<{id:number}>("INSERT INTO option_groups(product_id,name,position) VALUES(?,?,?) RETURNING id", [productId, group.name, index + 1]))!.id;
          else await runtimeRun("UPDATE option_groups SET position=? WHERE id=? AND product_id=?", [index + 1, groupId, productId]);
          const values = await runtimeAll<{id:number;value:string}>("SELECT id,value FROM option_values WHERE option_group_id=?", [groupId]);
          for (const old of values) if (!group.values.includes(old.value)) await runtimeRun("DELETE FROM option_values WHERE id=? AND option_group_id=?", [old.id, groupId]);
          for (const value of group.values) if (!values.some(old => old.value === value)) await runtimeRun("INSERT INTO option_values(option_group_id,value) VALUES(?,?)", [groupId, value]);
        }
      }


      const nextVersion = business.content_version + 1;
      if (!batch) {
        const bumped = await runtimeRun(
          "UPDATE businesses SET content_version=? WHERE id=? AND content_version=?",
          [nextVersion, command.businessId, business.content_version],
        );
        if (bumped.changes !== 1) throw new ProductUpkeepError("The showroom changed while saving.", 409, "stale_version");
        const finalCatalog = (await runtimeCatalogByBusinessId(command.businessId, true))!;
        await runtimeRun(
          "INSERT INTO published_catalog_versions(business_id,content_version,snapshot_json,change_kind,actor_user_id) VALUES(?,?,?,'product_upkeep',?)",
          [command.businessId, nextVersion, JSON.stringify(catalogToRevisionSnapshotV4(finalCatalog)), user.id],
        );
      }
      if (!batch) await recordPublication(user, command, payloadHash, productId, business.content_version, nextVersion);
      return { productId, contentVersion: nextVersion, duplicate: false };
    });
}

async function recordPublication(user: SessionUser, command: BasicProductCommand, payloadHash: string,
  productId: number, baseVersion: number, contentVersion: number) {
  // Receipts reference an existing immutable catalog version. Batch callers
  // record every member only after publishing their shared final snapshot.
  await runtimeRun(`INSERT INTO product_upkeep_commands(business_id,idempotency_key,payload_hash,actor_user_id,result_product_id,result_content_version)
    VALUES(?,?,?,?,?,?)`, [command.businessId, command.idempotencyKey, payloadHash, user.id, productId, contentVersion]);
  await runtimeRun('INSERT INTO audit_logs(user_id,business_id,action,detail,ip_hash) VALUES(?,?,?,?,?)',
    [user.id, command.businessId, 'product.basic_upkeep_published', JSON.stringify({productId,kind:command.kind,
      serviceAttribution:Boolean(command.serviceNote),baseVersion,contentVersion}), '']);
}

async function publishBatch(user: SessionUser, members: readonly ProductBatchMember[]): Promise<ProductUpkeepResult[]> {
  validateProductUpkeepBatch(members.map(member => member.command));
  return runtimeTransaction(async () => {
    const first = members[0].command;
    await authorize(user, first, true);
    await runtimeRun('UPDATE businesses SET content_version=content_version WHERE id=?', [first.businessId]);
    const stored = await runtimeAll<StoredCommand & {idempotency_key: string}>(
      `SELECT idempotency_key,payload_hash,result_product_id,result_content_version FROM product_upkeep_commands
       WHERE business_id=? AND idempotency_key IN (${members.map(() => '?').join(',')})`,
      [first.businessId, ...members.map(member => member.command.idempotencyKey)]);
    if (stored.length) {
      if (stored.length !== members.length || new Set(stored.map(row => row.result_content_version)).size !== 1 ||
          members.some(member => !stored.some(row => row.idempotency_key === member.command.idempotencyKey &&
            row.payload_hash === member.payloadHash && row.result_product_id === member.command.productId))) {
        throw new ProductUpkeepError('The batch was already used for different or partial content.', 409, 'idempotency_conflict');
      }
      return members.map(member => {
        const row = stored.find(row => row.idempotency_key === member.command.idempotencyKey)!;
        return {productId: row.result_product_id, contentVersion: row.result_content_version, duplicate: true};
      });
    }
    const business = await authorize(user, first, true);
    if (business.content_version !== first.expectedContentVersion) {
      throw new ProductUpkeepError('The showroom changed while the batch was open.', 409, 'stale_version');
    }
    const before = (await runtimeCatalogByBusinessId(first.businessId, true))!;
    await runtimeRun(`INSERT INTO published_catalog_versions(business_id,content_version,snapshot_json,change_kind,actor_user_id)
      VALUES(?,?,?,'baseline',?) ON CONFLICT(business_id,content_version) DO NOTHING`,
      [first.businessId, business.content_version, JSON.stringify(catalogToRevisionSnapshotV4(before)), user.id]);
    const results: ProductUpkeepResult[] = [];
    for (const member of members) results.push(await publishOne(user, member.command, null, member.payloadHash, [], true));
    const version = business.content_version + 1;
    const bumped = await runtimeRun('UPDATE businesses SET content_version=? WHERE id=? AND content_version=?',
      [version, first.businessId, business.content_version]);
    if (bumped.changes !== 1) throw new ProductUpkeepError('The showroom changed while saving the batch.', 409, 'stale_version');
    const after = (await runtimeCatalogByBusinessId(first.businessId, true))!;
    await runtimeRun(`INSERT INTO published_catalog_versions(business_id,content_version,snapshot_json,change_kind,actor_user_id)
      VALUES(?,?,?,'product_upkeep',?)`, [first.businessId, version, JSON.stringify(catalogToRevisionSnapshotV4(after)), user.id]);
    for (const [index,member] of members.entries()) {
      await recordPublication(user, member.command, member.payloadHash, results[index].productId, business.content_version, version);
    }
    return results;
  });
}

export const postgresProductUpkeepPort: BatchProductUpkeepPort = {
  async assertAuthorized(user, command) { await authorize(user, command); },
  publish: (user, command, image, hash, gallery) => publishOne(user, command, image, hash, gallery),
  publishBatch,
};
