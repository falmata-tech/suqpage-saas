"use client";
import {reportRelatedParams,type ReportListView} from '@/lib/listing-report-navigation';
import {productEditorPanels,isProductEditorPanel,type ProductEditorPanel} from "@/lib/workspace-task-hierarchy";
import { useUiText } from "@/lib/i18n/ui";


import { useEffect, useRef, useState, type ReactNode } from "react";
import {unstable_rethrow} from "next/navigation";
import LoadingBar from "@/components/LoadingBar";
import ProductMediaFields from "@/components/ProductMediaFields";
import ProductOptionsFields from "@/components/ProductOptionsFields";
import type { Catalog, Product } from "@/lib/types";
import { MAX_SUPPLY_QUANTITY, SUPPLY_UNITS } from "@/lib/offering-terms";
import {isOrderScope} from "@/lib/order-scope";
import type {OwnerEditResult} from "@/lib/owner-edit-contract";
import useFormExitGuard from "./useFormExitGuard";
import {
  activeProductKinds,
  isActiveProductKind,
  productSupplyLabel,
  type OfferingKind,
} from "@/lib/offerings";
function ProductFormControls({ children, pending }: { children: ReactNode; pending: boolean }) {
  const [ready, setReady] = useState(false);
  const t = useUiText();
  useEffect(() => setReady(true), []);
  const busy = !ready || pending;
  return (
    <>
      <div className="field full" hidden={!busy}>
        {busy && <LoadingBar label={pending ? t("Saving...") : undefined} />}
      </div>
      <fieldset style={{ display: "contents" }} aria-label={t("Products")} aria-busy={busy} disabled={busy}>
        {children}
      </fieldset>
    </>
  );
}
export default function ProductForm({
  catalog,
  product,
  action,
  businessId,
  contentVersion,
  idempotencyKey,
  staffMode,
  exampleVideoRef,
  cancelHref = `/dashboard/products?business=${businessId}`,
  listOrigin,
  report,
  reportOrigin,
}: {
  catalog: Catalog;
  product?: Product;
  action: (formData: FormData) => OwnerEditResult | Promise<OwnerEditResult>;
  businessId: number;
  contentVersion: number;
  idempotencyKey: string;
  staffMode: boolean;
  exampleVideoRef?:string;
  cancelHref?:string;
  listOrigin?:{q?:string;page?:string};
  report?:string;
  reportOrigin?:ReportListView;
}) {
  const t = useUiText();
  const formRef = useRef<HTMLFormElement>(null);
  const sectionHeading = useRef<HTMLHeadingElement>(null);
  const [panel,setPanel] = useState<ProductEditorPanel|"overview">(product?"overview":"details");
  const changePanel=(next:ProductEditorPanel|"overview")=>{setPanel(next);requestAnimationFrame(()=>{sectionHeading.current?.focus();formRef.current?.scrollIntoView({block:"start"});});};
  const inFlight = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const exit = useFormExitGuard(formRef, inFlight);
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [availability, setAvailability] = useState(
    product?.availability || "not_listed",
  );
  const [offeringKind, setOfferingKind] = useState<OfferingKind | "">(
    !product ? "standard_product" : isActiveProductKind(product.offering_kind) ? product.offering_kind : "",
  );
  const [price, setPrice] = useState(
    product?.price_minor == null ? "" : (product.price_minor / 100).toFixed(product.price_minor % 100 ? 2 : 0),
  );
  const [supplyUnit, setSupplyUnit] = useState(product?.supply_unit || "");
  const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(String(product?.minimum_order_quantity ?? ""));
  const [maximumOrderQuantity, setMaximumOrderQuantity] = useState(String(product?.maximum_order_quantity ?? ""));
  const [priceQuantity, setPriceQuantity] = useState(String(product?.price_quantity ?? ""));
  const [quantityUnit, setQuantityUnit] = useState(product?.quantity_unit || "");
  const [highlights, setHighlights] = useState((product?.highlights || []).join("\n"));
  const [orderScope, setOrderScope] = useState(product?.order_scope || "unspecified");
  const [minimumOrderSummary, setMinimumOrderSummary] = useState(product?.minimum_order_summary || "");
  const [leadTimeSummary, setLeadTimeSummary] = useState(product?.lead_time_summary || "");
  const [capacitySummary, setCapacitySummary] = useState(product?.capacity_summary || "");
  const [imagePreview, setImagePreview] = useState(product?.image_path || "");
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  return (
    <form ref={formRef} aria-busy={saving} onInvalidCapture={event=>{
      const invalid=formRef.current?.querySelector<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>('input:invalid,textarea:invalid,select:invalid');
      const section=invalid?.closest<HTMLElement>('[data-product-panel]')?.dataset.productPanel;
      if(isProductEditorPanel(section)&&section!==panel){event.preventDefault();if(event.target===invalid){setPanel(section);requestAnimationFrame(()=>{invalid.focus();invalid.reportValidity();});}}
    }} onSubmit={async event => {
      event.preventDefault();
      if (inFlight.current) return;
      const formData = new FormData(event.currentTarget);
      for (const file of galleryFiles) formData.append("mediaImages", file);
      inFlight.current = true; setSaving(true); setError("");
      try {
        const result = await action(formData);
        if (result) setError(result.error);
        else exit.markSaved();
      } catch (error) {
        try { unstable_rethrow(error); }
        catch (navigation) { exit.allowExit(); throw navigation; }
        setError("Unable to connect. Please try again.");
      } finally { inFlight.current = false; setSaving(false); }
    }} className="product-upkeep-form product-workspace-form">
      <ProductFormControls pending={saving}>
      <input type="hidden" name="businessId" value={businessId} />
      {report&&<><input type="hidden" name="report" value={report}/>{Object.entries(reportRelatedParams(reportOrigin)).map(([key,value])=><input key={key} type="hidden" name={key} value={value}/>)}</>}
      <input type="hidden" name="nav_q" value={listOrigin?.q || ""} />
      <input type="hidden" name="nav_page" value={listOrigin?.page || ""} />
      <input
        type="hidden"
        name="expectedContentVersion"
        value={contentVersion}
      />
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="kind" value={product ? "update" : "create"} />
      {product ? (
        <input type="hidden" name="productId" value={product.id} />
      ) : null}

      <div className="product-task-heading">
        {panel!=="overview"&&<button type="button" className="task-parent-link" onClick={()=>changePanel('overview')}><span aria-hidden="true">←</span> {t('Back to product')}</button>}
        <h2 ref={sectionHeading} tabIndex={-1}>{t(panel==='overview'?'Manage':productEditorPanels.find(item=>item.id===panel)!.label)}</h2>
      </div>
      <div className="product-task-overview" hidden={panel!=='overview'}>
      <aside className="field full product-upkeep-preview" aria-live="polite">
        <div className="product-upkeep-preview-image">
          {imagePreview ? (
            <img src={imagePreview} alt="" />
          ) : (
            <span aria-hidden="true">◇</span>
          )}
        </div>
        <div>
          <span className={`badge ${availability}`}>
            {t(productSupplyLabel(offeringKind, availability))}
          </span>
          <strong>{name || t("Name preview")}</strong>
          {description ? <p>{description}</p> : null}
          {price ? <strong>ETB {price}</strong> : null}
          {quantityUnit ? <p>{t("Offered by")}{" "}{quantityUnit}</p> : null}
          {highlights.trim() ? <ul className="product-upkeep-facts">{highlights.split(/\r?\n/).filter(Boolean).slice(0, 6).map((item) => <li key={item}>{item}</li>)}</ul> : null}
        </div>
      </aside>

        <nav aria-label={t('Edit product')} className="task-directory">
          {productEditorPanels.map(item=><button key={item.id} type="button" className="task-directory-row" onClick={()=>changePanel(item.id)}><span>{t(item.label)}</span><span aria-hidden="true">›</span></button>)}
        </nav>
      </div>
      <section className="product-editor-panel form-grid" data-product-panel="details" hidden={panel!=="details"} aria-label={t(productEditorPanels.find(item=>item.id==="details")!.label)}>
      <div className="field full">
        <label htmlFor="product-name">{t("Name")}</label>
        <input
          id="product-name"
          name="name"
          required
          maxLength={140}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label htmlFor="product-offering-kind">{t("How is this product supplied?")}</label>
        <select
          id="product-offering-kind"
          name="offeringKind"
          required
          value={offeringKind}
          onChange={(event) => setOfferingKind(event.target.value as OfferingKind)}
        >
          <option value="" disabled>{t("Choose a product type")}</option>
          {activeProductKinds.map((kind) => (
            <option key={kind} value={kind}>{t(kind === "made_to_order" ? "Made to order" : "Ready to ship")}</option>
          ))}
        </select>
        {!offeringKind ? <small>{t("Choose how this product is supplied before saving.")}</small> : offeringKind === "made_to_order" ? <small>{t("Products are made after the customer orders.")}</small> : null}
      </div>

      {staffMode ? <>
      <input type="hidden" name="quantityMode" value="optional" />
      <div className="field product-quantity-note">
        <strong>{t("Desired quantity is optional")}</strong>
        <small>{t("Buyers may add a quantity to their inquiry or leave it open for discussion.")}</small>
      </div>

      </> : null}

      <div className="field full">
        <label htmlFor="product-description">{t("Description")}</label>
        <textarea
          id="product-description"
          name="description"
          required
          maxLength={3000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className="field full">
        <label htmlFor="product-highlights">{t("Highlights")}{" "}<span className="optional">{t("(optional)")}</span></label>
        <textarea
          id="product-highlights"
          name="highlights"
          maxLength={485}
          value={highlights}
          onChange={(event) => setHighlights(event.target.value)}
          placeholder={t("One highlight per line Locally serviceable Food-safe stainless steel")}
        />
        <small>{t("Up to six highlights, each 80 characters or fewer.")}</small>
      </div>

      {staffMode ? <>
      <ProductOptionsFields initial={(product?.option_groups || []).map(group => ({name:group.name,values:group.values.map(value=>value.value)}))} />
      <div className="field">
        <label htmlFor="product-category">{t("Category")}</label>
        <select
          id="product-category"
          name="categoryId"
          defaultValue={product?.category_id || ""}
        >
          <option value="">{t("Unassigned")}</option>
          {catalog.categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      </> : null}

      </section>
      <section className="product-editor-panel form-grid" data-product-panel="pricing" hidden={panel!=="pricing"} aria-label={t(productEditorPanels.find(item=>item.id==="pricing")!.label)}>
      <div className="field">
        <label htmlFor="product-price">{t("Price in ETB")}{" "}<span className="optional">{t("(optional)")}</span></label>
        <input
          id="product-price"
          name="priceEtb"
          type="number"
          min="0"
          max="9999999.99"
          step="0.01"
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder="1250"
        />
      </div>

      <div className="field">
        <label htmlFor="product-order-scope">{t("Order sizes")}</label>
        <select id="product-order-scope" name="orderScope" value={orderScope} onChange={event => { if(isOrderScope(event.target.value)) setOrderScope(event.target.value); }}>
          <option value="unspecified">{t("Ask me about order size")}</option>
          <option value="single">{t("Single items")}</option>
          <option value="bulk">{t("Bulk orders")}</option>
          <option value="both">{t("Single items and bulk orders")}</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="product-unit">{t("Offered by")}{" "}<span className="optional">{t("(optional)")}</span></label>
        <input
          id="product-unit"
          name="quantityUnit"
          maxLength={40}
          value={quantityUnit}
          onChange={(event) => setQuantityUnit(event.target.value)}
          placeholder={t("piece, kg, box or set")}
        />
      </div>

      <div className="field">
        <label htmlFor="product-supply-unit">{t("Supply unit")} <span className="optional">{t("(optional)")}</span></label>
        <select id="product-supply-unit" name="supplyUnit" value={supplyUnit} onChange={event => setSupplyUnit(event.target.value)}>
          <option value="">{t("Use no supply unit")}</option>
          {SUPPLY_UNITS.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
        </select>
      </div>
      {supplyUnit && <>
        <div className="field">
          <label htmlFor="product-min-order-quantity">{t("Minimum quantity per order")} <span className="optional">{t("(optional)")}</span></label>
          <input id="product-min-order-quantity" name="minimumOrderQuantity" type="number" min={1} max={MAX_SUPPLY_QUANTITY} step={1} inputMode="numeric" value={minimumOrderQuantity} onChange={event => setMinimumOrderQuantity(event.target.value)}/>
        </div>
        <div className="field">
          <label htmlFor="product-max-order-quantity">{t("Maximum quantity per order")} <span className="optional">{t("(optional)")}</span></label>
          <input id="product-max-order-quantity" name="maximumOrderQuantity" type="number" min={1} max={MAX_SUPPLY_QUANTITY} step={1} inputMode="numeric" value={maximumOrderQuantity} onChange={event => setMaximumOrderQuantity(event.target.value)}/>
          <small>{t("Publish both quantities to appear in quantity searches.")}</small>
        </div>
        {price.trim() !== "" && <div className="field">
          <label htmlFor="product-price-quantity">{t("Quantity covered by the price")} <span className="optional">{t("(optional)")}</span></label>
          <input id="product-price-quantity" name="priceQuantity" type="number" min={1} max={MAX_SUPPLY_QUANTITY} step={1} inputMode="numeric" value={priceQuantity} onChange={event => setPriceQuantity(event.target.value)}/>
        </div>}
      </>}

      <div className="field">
        <label htmlFor="product-minimum-order">{t("Minimum order")} <span className="optional">{t("(optional)")}</span></label>
        <input id="product-minimum-order" name="minimumOrderSummary" maxLength={140} value={minimumOrderSummary} onChange={event => setMinimumOrderSummary(event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="product-lead-time">{t("Typical lead time")} <span className="optional">{t("(optional)")}</span></label>
        <input id="product-lead-time" name="leadTimeSummary" maxLength={140} value={leadTimeSummary} onChange={event => setLeadTimeSummary(event.target.value)} />
      </div>
      <div className="field full">
        <label htmlFor="product-capacity">{t("Supply capacity")} <span className="optional">{t("(optional)")}</span></label>
        <input id="product-capacity" name="capacitySummary" maxLength={180} value={capacitySummary} onChange={event => setCapacitySummary(event.target.value)} />
      </div>



      </section>
      <section className="product-editor-panel form-grid" data-product-panel="media" hidden={panel!=="media"} aria-label={t(productEditorPanels.find(item=>item.id==="media")!.label)}>
      <ProductMediaFields exampleVideoRef={exampleVideoRef} staffMode={staffMode} product={product} onFiles={setGalleryFiles} onCover={setImagePreview} />

      </section>
      <section className="product-editor-panel form-grid" data-product-panel="publishing" hidden={panel!=="publishing"} aria-label={t(productEditorPanels.find(item=>item.id==="publishing")!.label)}>
      <div className="field"><label htmlFor="product-visibility">{t("Visibility")}</label><select id="product-visibility" name="isPublished" defaultValue={product?.is_published === 0 ? "0" : "1"}><option value="1">{t("Listed on my page")}</option><option value="0">{t("Hidden from buyers")}</option></select><small>{t("Your business must be published before buyers can see listed products.")}</small></div>

      <div className="field">
        <label htmlFor="product-availability">{t("Availability")}</label>
        <select
          id="product-availability"
          name="availability"
          value={availability}
          onChange={(event) =>
            setAvailability(
              event.target.value as Product["availability"],
            )
          }
        >
          <option value="available">{t("Available")}</option>
          <option value="limited">{t("Limited availability")}</option>
          <option value="unavailable">{t("Unavailable")}</option>
          <option value="coming_soon">{t("Coming soon")}</option>
          <option value="not_listed">{t("Do not show availability")}</option>
        </select>
      </div>

      {staffMode ? (
        <div className="field full">
          <label htmlFor="service-note">{t("Customer-service note")}</label>
          <input
            id="service-note"
            name="serviceNote"
            required
            maxLength={300}
          />
          </div>
      ) : null}

      </section>
      <div className="field full inline-actions product-task-actions">
        {error ? <p className="error" role="alert">{t(error)}</p> : null}
        <button className="btn brand" type="submit" disabled={saving}>
          {saving ? t("Saving...") : product ? t("Save changes") : t("Add item")}
        </button>
        <button className="btn secondary" type="button" disabled={saving} onClick={() => exit.requestExit(cancelHref)}>{t("Cancel")}</button>
      </div>
      </ProductFormControls>
      {exit.confirmation}
    </form>
  );
}
