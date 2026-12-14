
import { useUiText } from "@/lib/i18n/ui";
import {orderScopeLabels} from "@/lib/order-scope";
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  privacyEnhancedYouTubeEmbedUrl,
} from "@/lib/youtube-provider";
import {productVideo} from "@/lib/video/product-video";
import {approvedDemoVideo} from "@/lib/video/demo-video-catalog";
import FirstPartyDemoVideo from "@/components/FirstPartyDemoVideo";
import { LIVE_PLATFORM_LABELS } from "@/lib/live-showroom";
import { heroMediaIntegrationForComponent } from "@/lib/showroom-guidance";
import {
  productSupplyLabel,
} from "@/lib/offerings";
import styles from "./bank.module.css";
import type {
  BankPresentationContext,
  BankProductView,
  BankSectionRendererProps,
} from "./types";

function variantName(componentId: string): string {
  return componentId.split("@")[0].split(".").slice(1).join("-");
}

function SectionRoot({
  slot,
  variant,
  label,
  experience,
  properties,
  mediaIntegration,
  surfaceRole,
  anchorId,
  children,
}: {
  slot: string;
  variant: string;
  label: string;
  experience: BankSectionRendererProps["experience"];
  properties?: BankSectionRendererProps["properties"];
  mediaIntegration?: string;
  surfaceRole?: BankSectionRendererProps["surfaceRole"];
  anchorId?: string;
  children: ReactNode;
}) {
  const style = {
    "--bank-section-columns":
      typeof properties?.columns === "number"
        ? String(properties.columns)
        : undefined,
    "--bank-hero-height":
      typeof properties?.height === "number"
        ? `${properties.height}px`
        : undefined,
  } as CSSProperties;
  return (
    <section
      id={anchorId}
      className={`${styles.section} ${styles[slot] || ""}`}
      data-slot={slot}
      data-variant={variant}
      data-media-integration={mediaIntegration}
      data-density={
        typeof properties?.density === "string"
          ? properties.density
          : undefined
      }
      data-alignment={
        typeof properties?.alignment === "string"
          ? properties.alignment
          : undefined
      }
      data-surface={
        surfaceRole
      }
      data-motion={experience.motionIntensity}
      data-decoration={experience.decorativeDepth}
      data-reveal={
        typeof properties?.reveal_style === "string"
          ? properties.reveal_style
          : undefined
      }
      data-interaction={
        typeof properties?.interaction_style === "string"
          ? properties.interaction_style
          : undefined
      }
      aria-label={label}
      style={style}
    >
      {children}
    </section>
  );
}

function ProductVisual({ product }: { product: BankProductView }) {
  return product.imageRef ? (
    <img className={styles.productImage} src={product.imageRef} alt={product.name} />
  ) : (
    <div className={styles.productPlaceholder} aria-hidden="true">
      <span className={styles.placeholderTexture} />
    </div>
  );
}

function mediaAsset(
  block: BankSectionRendererProps["contentBlock"],
  slotKey?: string,
) {
  const media = slotKey
    ? block?.media.find((entry) => entry.slotKey === slotKey)
    : block?.media[0];
  return media?.assetKeys[0] || "";
}

function blockItems(block: BankSectionRendererProps["contentBlock"]) {
  if (!block || !("items" in block)) return [];
  return block.items;
}

function ControlledVideoFrame({
  asset,
  title,
  businessId,
}: {
  asset: string;
  title: string;
  businessId: number;
}) {
  const t = useUiText();
  const [playing, setPlaying] = useState(false);
  if (!asset) return null;
  let src = "";
  let demo = false;
  try {
    demo=productVideo(asset).provider==='demo';
    if(demo&&!approvedDemoVideo(asset,businessId))return null;
    if(!demo)src = privacyEnhancedYouTubeEmbedUrl(asset);
  } catch {
    return null;
  }
  return (
    <div className={styles.videoFrame} data-playing={playing ? "true" : "false"}>
      {playing ? demo ? <FirstPartyDemoVideo video={asset} title={title}/> : (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={t("Play {value1}", { value1: title })}>
          <i aria-hidden="true" />
          <span>
            <strong>{t(demo ? "Watch video" : "Watch the process")}</strong>
          </span>
        </button>
      )}
    </div>
  );
}

function VideoFrame({ block, businessId }: { block: BankSectionRendererProps["contentBlock"]; businessId:number }) {
  const t = useUiText();
  return (
    <ControlledVideoFrame
      asset={mediaAsset(block, "video")}
      title={block?.title || t("Showroom video")}
      businessId={businessId}
    />
  );
}

function BrandMark({ context }: { context: BankPresentationContext }) {
  return (
    <span className={styles.brandMark}>
      {context.business.logoRef ? (
        <img
          className={styles.brandLogo}
          src={context.business.logoRef}
          alt=""
        />
      ) : (
        <span className={styles.brandGlyph} aria-hidden="true">
          {context.business.name.slice(0, 1)}
        </span>
      )}
      <span>{context.business.name}</span>
    </span>
  );
}

function ShowroomSectionNavigation({
  context,
}: {
  context: BankPresentationContext;
}) {
  const t = useUiText();
  const links = [
    ["Home", context.sectionAnchorIds.home],
    ["Story", context.sectionAnchorIds.story],
    ["Offerings", context.sectionAnchorIds.offerings],
    ["Contact", context.sectionAnchorIds.contact],
  ] as const;
  return (
    <nav className={styles.showroomSectionNav} aria-label={t("Page sections")}>
      {links.filter(([, anchorId]) => Boolean(anchorId)).map(([label, anchorId]) => (
        <a key={anchorId} href={`#${anchorId}`}>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function BankHeaderSection({
  context,
  definition,
  experience,
  properties,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  return (
    <header
      className={`${styles.section} ${styles.header}`}
      data-slot="header"
      data-variant={variant}
      data-density={
        typeof properties?.density === "string"
          ? properties.density
          : undefined
      }
      data-motion={experience.motionIntensity}
      data-decoration={experience.decorativeDepth}
      data-reveal={
        typeof properties?.reveal_style === "string"
          ? properties.reveal_style
          : undefined
      }
      data-interaction={
        typeof properties?.interaction_style === "string"
          ? properties.interaction_style
          : undefined
      }
      data-surface={
        surfaceRole
      }
      aria-label={t("{value1} preview", { value1: definition.name })}
    >
      <BrandMark context={context} />
      <ShowroomSectionNavigation context={context} />
      {context.business.isLive ? (
        <span className={styles.headerMediaActions}>
          {context.business.isLive && context.business.livePlatform && context.business.liveUrl ? (
            <a
              className={styles.liveAction}
              href={context.business.liveUrl}
              target="_blank"
              rel="noreferrer"
            >
              <i aria-hidden="true" />
              {t("Live on:")}{" "}{LIVE_PLATFORM_LABELS[context.business.livePlatform]}
            </a>
          ) : null}
        </span>
      ) : null}
    </header>
  );
}

export function BankHeroSection({
  context,
  definition,
  contentBlock,
  experience,
  properties,
  mediaIntegration: selectedMediaIntegration,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  const heroImage = mediaAsset(contentBlock, "hero_image") || context.business.heroImageRef;
  const supportingHeroImages = context.products
    .map((product) => product.imageRef)
    .filter((ref) => ref && ref !== heroImage)
    .slice(0, 2);
  const usesMultiPlaneMedia =
    ["editorial-collage", "collection-mosaic"].includes(variant) &&
    supportingHeroImages.length >= 2 &&
    !["surface_blend", "ambient_overlay", "product_stage"].includes(
      selectedMediaIntegration || "",
    );
  const mediaIntegration =
    selectedMediaIntegration ??
    heroMediaIntegrationForComponent(definition.id) ??
    undefined;
  return (
    <SectionRoot
      anchorId={context.sectionAnchorIds.home}
      slot="hero"
      variant={variant}
      label={t("{value1} preview", { value1: definition.name })}
      experience={experience}
      properties={properties}
      mediaIntegration={mediaIntegration}
      surfaceRole={surfaceRole}
    >
      <div className={styles.heroCopy}>
        <span className={styles.kicker}>{contentBlock?.kicker || context.business.tagline}</span>
        <h2>{contentBlock?.title || context.business.heroTitle}</h2>
        <p>{contentBlock?.body || context.business.heroSubtitle}</p>
        <a href={`#${context.sectionAnchorIds.offerings}`} onClick={() => context.onCategoryChange("all")}>
          {t("Explore products")}</a>
      </div>
      <div
        className={styles.heroVisual}
        data-media-planes={usesMultiPlaneMedia ? "multiple" : "single"}
      >
        {heroImage ? (
          <img src={heroImage} alt="" />
        ) : (
          <div className={styles.heroTexture} aria-hidden="true" />
        )}
        {usesMultiPlaneMedia
          ? supportingHeroImages.map((imageRef) => (
              <img key={imageRef} src={imageRef} alt="" aria-hidden="true" />
            ))
          : null}
      </div>
    </SectionRoot>
  );
}

export function BankNavigationSection({
  context,
  definition,
  experience,
  properties,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  return (
    <SectionRoot
      slot="navigation"
      variant={variant}
      label={t("{value1} preview", { value1: definition.name })}
      experience={experience}
      properties={properties}
      surfaceRole={surfaceRole}
    >
      <div className={styles.navigationLabel}>{t("Browse the catalog")}</div>
      <nav className={styles.categoryNav} aria-label={t("Product categories")}>
        <button
          type="button"
          aria-pressed={context.selectedCategory === "all"}
          onClick={() => context.onCategoryChange("all")}
        >
          {t("All products")}</button>
        {context.categories.map((item, index) => (
          <button
            type="button"
            key={item.key}
            aria-pressed={context.selectedCategory === item.key}
            onClick={() => context.onCategoryChange(item.key)}
          >
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {item.name}
          </button>
        ))}
      </nav>
    </SectionRoot>
  );
}

export function BankContentSection({
  context,
  definition,
  contentBlock,
  experience,
  properties,
  mediaIntegration: selectedMediaIntegration,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  const statements = blockItems(contentBlock).map((item) =>
    "label" in item
      ? { title: item.label, body: item.value }
      : { title: item.title, body: item.body },
  );
  const storyImage = mediaAsset(contentBlock, "story_image");
  const processVideoRef =
    contentBlock?.type === "highlights"
      ? context.business.processVideoRef
      : "";
  if (contentBlock?.type === "video") {
    return (
      <SectionRoot
        anchorId={context.sectionAnchorIds.story}
        slot="content"
        variant={variant}
        label={t("{value1} preview", { value1: definition.name })}
        experience={experience}
        properties={properties}
        mediaIntegration={selectedMediaIntegration ?? "natural"}
        surfaceRole={surfaceRole}
      >
        <div className={styles.contentHeading}>
          <span className={styles.kicker}>{contentBlock.kicker || definition.name}</span>
          <h2>{contentBlock.title}</h2>
          <p>{contentBlock.body}</p>
        </div>
        <div className={styles.contentBody}>
          <VideoFrame block={contentBlock} businessId={context.business.id} />
          {contentBlock.transcript ? <p>{contentBlock.transcript}</p> : null}
        </div>
      </SectionRoot>
    );
  }
  return (
    <SectionRoot
      anchorId={context.sectionAnchorIds.story}
      slot="content"
      variant={variant}
      label={t("{value1} preview", { value1: definition.name })}
      experience={experience}
      properties={properties}
      mediaIntegration={selectedMediaIntegration ?? "natural"}
      surfaceRole={surfaceRole}
    >
      <div className={styles.contentHeading}>
        <span className={styles.kicker}>{contentBlock?.kicker || definition.name}</span>
        <h2>{contentBlock?.title || context.business.name}</h2>
      </div>
      <div className={styles.contentBody}>
        {storyImage ? (
          <div className={styles.storyVisual}>
            <img className={styles.storyImage} src={storyImage} alt="" />
          </div>
        ) : null}
        <p>{contentBlock?.body || context.business.description}</p>
        {processVideoRef ? (
          <div className={styles.processVideo}>
            <span>{t(processVideoRef.startsWith('demo:') ? "Video" : "Inside the process")}</span>
            <ControlledVideoFrame
              asset={processVideoRef}
              title={t(processVideoRef.startsWith('demo:') ? "{value1} video" : "{value1} process video", { value1: context.business.name })}
              businessId={context.business.id}
            />
          </div>
        ) : null}
        <ol>
          {statements.map((statement, index) => (
            <li key={`${statement.title}-${index}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{statement.title}</strong>
                <p>{statement.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </SectionRoot>
  );
}

function CatalogControls({
  context,
  showSearch,
  showFilters,
}: {
  context: BankPresentationContext;
  showSearch: boolean;
  showFilters: boolean;
}) {
  const t = useUiText();
  return (
    <div className={styles.catalogControls}>
      {showSearch ? (
        <label>
          <span>{t("Search products and capabilities")}</span>
          <input
            value={context.query}
            onChange={(event) => context.onQueryChange(event.target.value)}
            placeholder={t("Search the catalog")}
          />
        </label>
      ) : null}
      {showFilters ? (
        <div className={styles.catalogFilters} aria-label={t("Catalog filters")}>
          <button
            type="button"
            aria-pressed={context.selectedCategory === "all"}
            onClick={() => context.onCategoryChange("all")}
          >
            {t("All")}</button>
          {context.categories.slice(0, 4).map((category) => (
            <button
              type="button"
              key={category.key}
              aria-pressed={context.selectedCategory === category.key}
              onClick={() => context.onCategoryChange(category.key)}
            >
              {category.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BankCatalogSection({
  context,
  definition,
  experience,
  properties,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  const normalizedQuery = context.query.trim().toLowerCase();
  const products = context.products.filter(
    (product) =>
      !normalizedQuery ||
      `${product.name} ${product.eyebrow} ${product.description}`
        .toLowerCase()
        .includes(normalizedQuery),
  );
  return (
    <SectionRoot
      slot="catalog"
      variant={variant}
      label={t("{value1} preview", { value1: definition.name })}
      experience={experience}
      properties={properties}
      surfaceRole={surfaceRole}
      anchorId={context.sectionAnchorIds.offerings}
    >
      <div className={styles.catalogHeading}>
        <div>
          <span className={styles.kicker}>{t("Products")}</span>
          <h2>{t("What")}{" "}{context.business.name} {" "}{t("offers")}</h2>
        </div>
        <CatalogControls
          context={context}
          showSearch={properties?.show_search !== false}
          showFilters={properties?.show_filters !== false}
        />
      </div>
      <div className={styles.productGrid}>
        {products.slice(0, 6).map((product) => (
          <article className={`${styles.productCard} sr-card`} key={product.key}>
            <button
              type="button"
              className={styles.productOpen}
              onClick={() => context.onOpenProduct(product)}
              aria-label={t("View {value1}", { value1: product.name })}
            >
              <ProductVisual product={product} />
            </button>
            <div className={styles.productCopy}>
              <div>
                <span>{t(productSupplyLabel(product.offeringKind, product.availability))}</span>
                <h3>{product.name}</h3>
              </div>
              <p>{product.description}</p>
              {orderScopeLabels(product.orderScope).length ? <small className={styles.productFact}>{orderScopeLabels(product.orderScope).map(label=>t(label)).join(" · ")}</small> : null}
              {product.capacitySummary ? (
                <small className={styles.productFact}>
                  {t("Capacity:")}{" "}{product.capacitySummary}
                </small>
              ) : null}
              <div className={styles.productActions}>
                <span data-availability={product.availability}>
                  {t(productSupplyLabel(product.offeringKind, product.availability))}
                </span>
                <button type="button" onClick={() => context.onAddProduct(product)}>
                  {t("Add to inquiry list")}</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </SectionRoot>
  );
}

export function BankTrustSection({
  context,
  definition,
  contentBlock,
  experience,
  properties,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  const facts = blockItems(contentBlock).length
    ? blockItems(contentBlock).map((item) =>
        "label" in item ? `${item.label}: ${item.value}` : `${item.title}: ${item.body}`,
      )
    : [
        context.business.description,
        context.business.contactLabel,
      ].filter((entry): entry is string => Boolean(entry));
  return (
    <SectionRoot
      slot="trust"
      variant={variant}
      label={t("{value1} preview", { value1: definition.name })}
      experience={experience}
      properties={properties}
      surfaceRole={surfaceRole}
    >
      <div className={styles.trustIntro}>
        <span className={styles.kicker}>{contentBlock?.kicker || definition.name}</span>
        <h2>{contentBlock?.title || t("Information from {value1}", { value1: context.business.name })}</h2>
        {contentBlock?.body ? <p>{contentBlock.body}</p> : null}
      </div>
      <div className={styles.trustGrid}>
        {facts.map((fact, index) => (
          <article key={`${fact}-${index}`}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <p>{fact}</p>
          </article>
        ))}
      </div>
    </SectionRoot>
  );
}

const ctaCopy: Record<string, { eyebrow: string; title: string; button: string }> = {
  inquiry: {
    eyebrow: "Product inquiry",
    title: "Bring the right products into one clear conversation.",
    button: "Start an inquiry",
  },
  wholesale: {
    eyebrow: "Quantity requirements",
    title: "Ask about products, quantities, and business requirements.",
    button: "Discuss requirements",
  },
  "sample-question": {
    eyebrow: "Product references",
    title: "Ask whether a sample or additional product reference is available.",
    button: "Ask the business",
  },
  consultation: {
    eyebrow: "Selection support",
    title: "Share the product specifications or project needs you are considering.",
    button: "Start a conversation",
  },
  "magazine-close": {
    eyebrow: "Continue the story",
    title: "Bring the pieces that caught your eye into one conversation.",
    button: "Build your inquiry",
  },
  "technical-brief": {
    eyebrow: "Project brief",
    title: "Share the products and requirements your project needs.",
    button: "Prepare a brief",
  },
};

export function BankCallToActionSection({
  context,
  definition,
  contentBlock,
  experience,
  properties,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  const copy = ctaCopy[variant] || ctaCopy.inquiry;
  const button =
    contentBlock?.type === "call_to_action" ? contentBlock.actionLabel : copy.button;
  return (
    <SectionRoot
      anchorId={context.sectionAnchorIds.contact}
      slot="callToAction"
      variant={variant}
      label={t("{value1} preview", { value1: definition.name })}
      experience={experience}
      properties={properties}
      surfaceRole={surfaceRole}
    >
      <div>
        <span className={styles.kicker}>{contentBlock?.kicker || copy.eyebrow}</span>
        <h2>{contentBlock?.title || copy.title}</h2>
        <p>{contentBlock?.body || context.business.contactLabel}</p>
      </div>
      <button type="button" onClick={context.onOpenCart}>
        {button}
      </button>
    </SectionRoot>
  );
}

export function BankFooterSection({
  context,
  definition,
  experience,
  properties,
  surfaceRole,
}: BankSectionRendererProps) {
  const t = useUiText();
  const variant = variantName(definition.id);
  return (
    <footer
      className={`${styles.section} ${styles.footer}`}
      data-slot="footer"
      data-variant={variant}
      data-alignment={
        typeof properties?.alignment === "string"
          ? properties.alignment
          : undefined
      }
      data-motion={experience.motionIntensity}
      data-decoration={experience.decorativeDepth}
      data-reveal={
        typeof properties?.reveal_style === "string"
          ? properties.reveal_style
          : undefined
      }
      data-interaction={
        typeof properties?.interaction_style === "string"
          ? properties.interaction_style
          : undefined
      }
      data-surface={surfaceRole}
      aria-label={t("{value1} preview", { value1: definition.name })}
    >
      <div className={styles.footerIdentity}>
        <BrandMark context={context} />
        {properties?.show_tagline !== false ? (
          <p>{context.business.tagline}</p>
        ) : null}
      </div>
      <div className={styles.footerShowroom}>
        <span>{t("Permanent AfricMade page")}</span>
        <strong>@{context.business.handle}</strong>
      </div>
      <div className={styles.footerContact}>
        <span>{t("Products and capabilities")}</span>
        <strong>{context.business.contactLabel}</strong>
      </div>
    </footer>
  );
}
