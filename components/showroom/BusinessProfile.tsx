"use client";
import { useUiText } from "@/lib/i18n/ui";
import { storefrontAccentVariables } from "@/lib/storefront-accent";
import type { CSSProperties, ReactNode, MouseEvent } from "react";
import { catalogOfferingLabel, isPublicProduct, productSupplyLabel } from "@/lib/offerings";
import { inquiryEligible, productHref } from "@/lib/product-inquiry";

import { ArrowRight, BadgeCheck, Globe, Mail, MapPin, MessageCircle, Music2, PackageOpen, Phone, Play, ListPlus, Search, ClipboardList, X, Camera, Send, Check } from "lucide-react";
import { useId, useState } from "react";
import type { ShowroomFacts } from "@africmade/contracts";
import type { ShopPageContent } from "@/lib/owner-page-domain";
import { formatEtbOfferPrice, formatSupplyQuantity } from "@/lib/offering-presentation";
import { normalizeProductVideoUrl, type ProductVideo } from "@/lib/video/product-video";
import SocialVideoFrame from "../SocialVideoFrame";
import FirstPartyDemoVideo from "../FirstPartyDemoVideo";
import YouTubeCoverVideo from "./YouTubeCoverVideo";
import type { DesignProps } from "./designs";
import { businessProfileDescription } from "@/lib/business-profile";
import { legacyPublicContacts, publicContactLinks, type PublicContactKind, type PublicContactLink } from "@/lib/business-profile-contacts";
import { canOpenPublicContact } from "@/lib/demo-inquiry-policy";
import { showroomCategories, showroomProductCategory } from "@/lib/showroom-categories";
import { showroomBusinessFacts, showroomStoryExcerpt, showroomVerificationRows } from "@/lib/showroom-facts-presentation";
import styles from "./BusinessProfile.module.css";

function ProfileDescription({ text }: { text: string }) {
  const t = useUiText();
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  if (!text) return null;
  const excerpt = showroomStoryExcerpt(text);
  return <div className={styles.description}>
    <p id={id} tabIndex={expanded ? 0 : undefined} data-scrollable-description={expanded && text.length > 1200 || undefined}>
      {excerpt && !expanded ? t("{value1}…", { value1: excerpt }) : text}
    </p>
    {excerpt ? <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? t("Read less") : t("Read more")}</button> : null}
  </div>;
}

function CoverMedia({ image, video, name }: { image: string; video: string; name: string }) {
  const t = useUiText();
  const [playing, setPlaying] = useState(false);
  let parsed: ProductVideo | null = null;
  if (video) {
    try { parsed = normalizeProductVideoUrl(video); }
    catch { /* Keep the poster available if a retained video reference is invalid. */ }
  }
  if (!image && !parsed) return null;
  const title = t("Video about {value1}", {value1: name});
  return <div className={styles.coverMedia} data-video-cover={Boolean(parsed) || undefined}>
    {playing && parsed ? parsed.provider === "demo" ? <FirstPartyDemoVideo video={parsed.managedRef} title={title} poster={image} />
      : parsed.provider === "youtube" ? <YouTubeCoverVideo video={parsed.managedRef} title={title} image={image} />
      : <SocialVideoFrame video={parsed.managedRef} poster={image} title={title} /> : <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image ? <><img src={image} alt="" fetchPriority="high" /><span className={styles.coverTint} aria-hidden="true" /></> : null}
      {parsed ? <button type="button" className={styles.playCover} aria-label={t("Play business video about {value1}", { value1: name })} onClick={() => setPlaying(true)}>
        <span><Play size={25} fill="currentColor" aria-hidden="true" /></span><span className={styles.playCaption}>{t("Meet the business")}</span>
      </button> : null}
    </>}
  </div>;
}

const contactIcons = { phone: Phone, email: Mail, website: Globe, whatsapp: MessageCircle, tiktok: Music2, instagram: Camera, telegram: Send, facebook: Globe } satisfies Record<PublicContactKind, typeof Phone>;
type SupportingSection = "story" | "verification" | "contact";
type ShowroomSection = "products" | SupportingSection;

export default function BusinessProfile(p: DesignProps & { profile: ShopPageContent; previewMode?: boolean; embedded?: boolean; productDetail?: ReactNode; listingOptions?: ReactNode; selectedIds?: number[]; showroomFacts?: ShowroomFacts; onBackToProducts?: () => void; onContact?: (event: MouseEvent<HTMLAnchorElement>, contact: PublicContactLink) => void }) {
  const t = useUiText();
  const { business } = p.catalog;
  const categories = showroomCategories(p.catalog);
  const visibleCount = p.catalog.products.filter(product => product.business_id === business.id && product.is_published && isPublicProduct(product)).length;
  const profile = p.profile;
  const catalogLabel = t(catalogOfferingLabel(p.catalog.products.filter(product => product.is_published && isPublicProduct(product))));
  const id = useId();
  const productsId = `${id}-products`;
  const storyId = `${id}-story`;
  const verificationId = `${id}-verification`;
  const contactId = `${id}-contact`;
  const BusinessHeading = p.embedded ? "h2" : "h1";
  const contacts = publicContactLinks(profile.contacts || legacyPublicContacts(business)).filter(contact=>["website","tiktok","instagram","facebook"].includes(contact.kind));
  const description = businessProfileDescription(profile);
  const facts = p.previewMode ? {
    ...p.showroomFacts,
    productionCapacity: profile.productionCapacity,
    estimatedVisits30Days: profile.showEstimatedVisits ? p.showroomFacts?.estimatedVisits30Days : undefined,
  } : p.showroomFacts;
  const productionCapacity = facts?.productionCapacity?.trim();
  const { location, visits } = showroomBusinessFacts(facts);
  const verification = showroomVerificationRows(facts, Boolean(business.is_demo));
  const hasStory = Boolean(description || productionCapacity);
  const contextOptions = [
    ...(hasStory ? [{ section: "story" as const, label: t("Our story"), id: storyId }] : []),
    { section: "verification" as const, label: t("Verification"), id: verificationId },
    { section: "contact" as const, label: t("Contact"), id: contactId },
  ];
  const phoneOptions = [{ section: "products" as const, label: catalogLabel, id: productsId }, ...contextOptions];
  const detailOpen = Boolean(p.productDetail);
  const [context, setContext] = useState<SupportingSection>("story");
  const [phone, setPhone] = useState<{ id: number; detailOpen: boolean; section: ShowroomSection }>({ id: business.id, detailOpen, section: "products" });
  const phoneChanged = phone.id !== business.id || phone.detailOpen !== detailOpen;
  if (phoneChanged) setPhone({ id: business.id, detailOpen, section: "products" });
  const phoneSection = phoneChanged || (phone.section === "story" && !hasStory) ? "products" : phone.section;
  const contextSection = context === "story" && !hasStory ? "verification" : context;
  const renderControls = (surface: "phone" | "desktop") => {
    const options = surface === "phone" ? phoneOptions : contextOptions;
    const selected = surface === "phone" ? phoneSection : contextSection;
    return <div role="group" aria-label={t("Business profile sections")} className={surface === "phone" ? styles.phoneControls : styles.desktopControls}>
      {options.map(({ section, label, id }) => <button type="button" key={section} aria-controls={id} aria-pressed={selected === section}
        onClick={() => {
          if (surface === "phone") setPhone({ id: business.id, detailOpen, section });
          if (section === "products" && detailOpen) p.onBackToProducts?.();
          if (section !== "products") setContext(section);
        }}>{label}</button>)}
    </div>;
  };
  const story = hasStory ? <section id={storyId} className={styles.story} data-section="story" aria-label={t("Our story")}>
      {description ? <div><h2>{t("Our story")}</h2><ProfileDescription key={business.id} text={description} /></div> : null}
      {productionCapacity ? <div className={styles.production}><h2>{t("Production capacity")}</h2><p>{productionCapacity}</p></div> : null}
    </section> : null;
  const catalog = <section id={productsId} className={styles.productsSection} aria-label={catalogLabel} data-showroom-catalog>
      {p.productDetail || <>
      <h2 className={styles.catalogHeading}>{catalogLabel}</h2>
      <div className={styles.filters}>
        <div className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <input type="search" aria-label={t("Search {value1}", { value1: catalogLabel.toLowerCase() })} placeholder={t("Search this business")} value={p.query} onChange={(e) => p.setQuery(e.target.value)} />
          {p.query ? <button type="button" title={t("Clear search")} aria-label={t("Clear product search")} onClick={() => p.setQuery("")}><X size={17} aria-hidden="true" /></button> : null}
        </div>
        <span className={styles.resultCount} aria-live="polite">{p.products.length} {p.products.length === 1 ? t("item") : t("items")}</span>
        {categories.length ? <div className={styles.categories} role="group" aria-label={t("Product category")} data-showroom-categories>
          <button type="button" className={styles.categoryChip} aria-pressed={p.filter === "all"} onClick={() => p.setFilter("all")}>
            <span>{t("All")}</span><span className={styles.categoryCount}>{visibleCount}</span>
          </button>
          {categories.map(category => <button key={category.id} type="button" className={styles.categoryChip} aria-pressed={p.filter === String(category.id)} onClick={() => p.setFilter(String(category.id))}>
            <span>{category.name}</span><span className={styles.categoryCount}>{category.count}</span>
          </button>)}
        </div> : null}
      </div>
      {p.products.length ? <div className={styles.grid}>
        {p.products.map((product) => {
          const category = showroomProductCategory(business.id, categories, product);
          const added = p.selectedIds?.includes(product.id);
          const minimum = product.minimum_order_quantity && product.supply_unit
            ? formatSupplyQuantity(product.minimum_order_quantity, product.supply_unit, t)
            : product.minimum_order_summary;
          const maximum = product.maximum_order_quantity && product.supply_unit
            ? formatSupplyQuantity(product.maximum_order_quantity, product.supply_unit, t)
            : null;
          const capacity = product.capacity_summary;
          return <article key={product.id} className={styles.product}>
          <div className={styles.productImage}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {product.image_path ? <img src={product.image_path} alt="" loading="lazy" decoding="async" /> : <PackageOpen size={32} aria-hidden="true" />}
          </div>
          <div className={styles.productCopy}>
            {category ? <span className={styles.productCategory} data-product-category>{category.name}</span> : null}
            <h3>{product.name}</h3>
            {product.description ? <p>{product.description}</p> : null}
            <div className={styles.productSupply}>
              <span className={styles.availability}>{t(productSupplyLabel(product.offering_kind, product.availability))}</span>
              <strong className={styles.price}>{product.price_minor !== null ? formatEtbOfferPrice(product.price_minor, product.price_quantity, product.supply_unit, t) : t("Ask for price")}</strong>
            </div>
            {minimum || maximum || capacity ? <dl className={styles.productFacts}>
              {minimum ? <div><dt>{t("Minimum order")}</dt><dd>{minimum}</dd></div> : null}
              {maximum ? <div><dt>{t("Maximum order")}</dt><dd>{maximum}</dd></div> : null}
              {capacity ? <div><dt>{t("Supply capacity")}</dt><dd>{capacity}</dd></div> : null}
            </dl> : null}
            <div className={styles.productActions}>
              <a className={styles.details} href={productHref(business.handle, product.id)}
                aria-label={t("{value1}: {value2}", { value1: t("View details"), value2: product.name })}
                onClick={e => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) { e.preventDefault(); p.openProduct(product); } }}>
                <span>{t("View details")}</span><ArrowRight size={16} aria-hidden="true" />
              </a>
              <button type="button" className={styles.add} aria-label={t("{value1}: {value2}", { value1: t(added ? "Added to inquiry list" : "Add to inquiry list"), value2: product.name })}
                disabled={!inquiryEligible(product) || added} onClick={() => p.addProduct(product)}>{added ? <Check size={16} aria-hidden="true" /> : <ListPlus size={16} aria-hidden="true" />}<span>{added ? t("Added to inquiry list") : t("Add to inquiry list")}</span></button>
            </div>
          </div>
        </article>;
        })}
      </div> : <div className={styles.empty}><PackageOpen size={28} aria-hidden="true" /><p>{p.query || p.filter !== "all" ? t("No matching {value1}.", { value1: catalogLabel.toLowerCase() }) : t("No {value1} yet.", { value1: catalogLabel.toLowerCase() })}</p>
        {p.query || p.filter !== "all" ? <button type="button" onClick={() => { p.setQuery(""); p.setFilter("all"); }}>{t("Show all")}{" "}{catalogLabel.toLowerCase()}</button> : null}
      </div>}
      </>}
    </section>;
  return <div className={styles.profile} data-business-profile data-store-accent={profile.accentColor || undefined} style={storefrontAccentVariables(profile.accentColor) as CSSProperties}>
    <section className={styles.cover} aria-label={t("Business introduction")}>
      <CoverMedia key={`${business.id}:${profile.heroImage}:${profile.videoUrl}`} image={profile.heroImage} video={profile.videoUrl} name={business.name} />
      <div className={styles.identity}>
        <div className={styles.identityHeading}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {business.logo_path ? <img className={styles.logo} src={business.logo_path} alt="" /> : null}
          <div className={styles.identityCopy}>
            <BusinessHeading className={styles.businessName}>{business.name}</BusinessHeading>
            <div className={styles.byline}>
              {location ? <span><MapPin size={15} aria-hidden="true" />{location}</span> : null}
              {!business.is_demo ? <span className={styles.handle}>@{business.handle}</span> : null}
            </div>
          </div>
        </div>
        <div className={styles.identityAside}>
          {Boolean(business.is_demo) && !detailOpen ? <span className={styles.exampleBadge}>{t("Example business")}</span> : null}
          {visits !== null ? <dl className={styles.businessFacts}>
            <div><dt>{t("Estimated visits")}</dt><dd>{visits} <span>{t("Last 30 days")}</span></dd></div>
          </dl> : null}
          {!detailOpen && p.listingOptions}
        </div>
      </div>
    </section>
    {renderControls("phone")}
    <div className={styles.showroomSections} data-phone-section={phoneSection} data-desktop-section={contextSection}>
      {catalog}
      <aside className={styles.showroomContext} aria-label={t("Business information")}>
        {renderControls("desktop")}
        {story}
        <section id={verificationId} className={styles.verification} data-section="verification" aria-label={t("Verification")}>
          <h2>{t("Verification")}</h2>
          <dl className={styles.verificationList}>
            {verification.map(({ key, label, confirmed, sample, statusLabel }) => <div key={key}>
              <dt>{t(label)}</dt>
              <dd className={styles.verificationStatus} data-confirmed={confirmed || undefined} data-sample={sample || undefined}>
                {confirmed || sample ? <BadgeCheck size={15} aria-hidden="true" /> : null}{t(statusLabel)}
              </dd>
            </div>)}
          </dl>
        </section>
        <section id={contactId} className={styles.contacts} data-section="contact" aria-label={t("Connect with this business")}>
          <h2>{t("Contact")}</h2>
          <div className={styles.contactLinks}>
            <button type="button" className={styles.contactInquiry} onClick={p.openCart}><ClipboardList size={18} aria-hidden="true" />{p.cartCount > 1 ? t("Inquire about selected items") : p.cartCount ? t("Inquire about selected item") : t("Contact this business")}</button>
            {contacts.map((contact) => {
              const Icon = contactIcons[contact.kind];
              const content = <><Icon size={18} aria-hidden="true" /><span>{t(contact.label)}</span></>;
              return p.previewMode || !canOpenPublicContact(business.is_demo, business.approvedDemoContactMethods, contact.kind) ? <span key={contact.kind} className={styles.contactPreview}>{content}</span>
                : <a key={contact.kind} onClick={event => p.onContact?.(event, contact)} href={contact.href} target={contact.external ? "_blank" : undefined} rel={contact.external ? "noopener noreferrer" : undefined}>
                  {content}{contact.external ? <span className="sr-only"> {" "}{t("(new tab)")}</span> : null}
                </a>;
            })}
          </div>
        </section>
      </aside>
    </div>
  </div>;
}
