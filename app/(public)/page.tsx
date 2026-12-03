import {readMarketSearch, MarketSearchError, MARKET_OFFERING_FILTER_KEYS, type MarketSearch} from '@/lib/market-search';
import Link from 'next/link';

import { MARKET_COMPACT_COPY, MARKET_STOREFRONT_COPY, SHOWROOM_PRODUCER_ACTION } from "@/lib/storefront-copy";
import { getUiText } from "@/lib/i18n/server";
import { Suspense } from "react";
import DiscoveryWorkspace from "@/components/DiscoveryWorkspace";
import { MarketWorkspaceLoading } from "@/components/PublicWorkspaceLoading";
import { getIndependentPublicMarketplace } from "@/lib/public-discovery-cache";
import {readExcludedBusinesses} from '@/lib/blocked-businesses-server';
import { BRAND_SOCIAL_IMAGE, publicSeoImageUrl, publicSeoUrl, safeJsonLd } from "@/lib/public-seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getUiText();
  const title = t(MARKET_STOREFRONT_COPY.title), description = t(MARKET_STOREFRONT_COPY.description);
  const url = publicSeoUrl("/");
  const image = publicSeoImageUrl(BRAND_SOCIAL_IMAGE);
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "AfricMade", images: image ? [image] : [] },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : [] } };
}

type MarketSearchParams = Promise<Record<string,string|string[]|undefined>>;

async function MarketWorkspace({ searchParams }: { searchParams: MarketSearchParams }) {
  const t = await getUiText();
  const query = await searchParams;
  const params=new URLSearchParams();for(const [key,value] of Object.entries(query)){for(const item of Array.isArray(value)?value:value?[value]:[])params.append(key,item);}
  let initialBusiness:MarketSearch,initialProduct:MarketSearch;
  // Older shared-query links open their requested view without coupling scopes.
  const hasUnprefixedOfferingFilter=MARKET_OFFERING_FILTER_KEYS.some(key=>params.has(key));
  const legacy=!([...params.keys()].some(k=>k.startsWith('b.')||k.startsWith('p.')))&&Boolean(query.q||query.industry||query.category||query.subcategory||query.place||query.offeringType||query.madeToOrder||hasUnprefixedOfferingFilter);
  const selectedView=query.view==='search'||(legacy&&query.view!=='map')?'search':query.view==='map'?'map':undefined;
  try {
    initialBusiness=readMarketSearch(params,'b.');initialProduct=readMarketSearch(params,'p.');
    // Validate retired/invalid unprefixed filters even on links without a query.
    const old=new URLSearchParams(params);for(const item of params.getAll('industry'))old.append('category',item);
    if(legacy)Object.assign(selectedView==='search'?initialProduct:initialBusiness,readMarketSearch(old));
    else if(params.has('offeringType')||params.has('madeToOrder')||hasUnprefixedOfferingFilter)readMarketSearch(old);
  } catch(error) {
    if(!(error instanceof MarketSearchError))throw error;
    return <section className="panel" role="alert"><p>{t('Check your search filters.')}</p><Link className="btn" href="/?view=map">{t('Clear filters')}</Link></section>;
  }
  const [discovery,productDiscovery,initialExclusions]=await Promise.all([getIndependentPublicMarketplace('businesses',initialBusiness),getIndependentPublicMarketplace('products',initialProduct),readExcludedBusinesses()]);

  return <>
    {query.showroom === "inactive" ? <div className="landing-account-notice" role="status">{t("That showroom is temporarily unavailable. Explore other showrooms in Market.")}</div> : null}
    <DiscoveryWorkspace
      discovery={discovery}
      productDiscovery={productDiscovery}
      initialExclusions={initialExclusions}
      initialBusiness={initialBusiness}
      initialProduct={initialProduct}
      hideIntro
      view={selectedView}
    />
  </>;
}

export default async function MarketPage({ searchParams }: {
  searchParams: MarketSearchParams;
}) {
  const t = await getUiText();
  return <div className="public-experience public-market-experience">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd({
        "@context": "https://schema.org", "@type": "WebSite", name: "AfricMade",
        url: publicSeoUrl("/"), description: t(MARKET_STOREFRONT_COPY.description),
      }) }} />
      <header className="market-landing-introduction">
        <div className="market-landing-copy">
          <h1><span className="market-landing-full-title">{t(MARKET_STOREFRONT_COPY.title)}</span><span className="market-landing-compact-title">{t(MARKET_COMPACT_COPY.title)}</span></h1>
          <p>{t(MARKET_STOREFRONT_COPY.description)}</p>
        </div>
        <Link className="market-landing-producer" href="/login">{t(SHOWROOM_PRODUCER_ACTION)}</Link>
      </header>
      <Suspense fallback={<MarketWorkspaceLoading />}><MarketWorkspace searchParams={searchParams} /></Suspense>
    </div>;
}
