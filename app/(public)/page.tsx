import {tryMarketWorkspaceFromParams} from '@/lib/market-workspace';
import Link from 'next/link';

import { MARKET_COMPACT_COPY, MARKET_STOREFRONT_COPY, SHOWROOM_PRODUCER_ACTION } from "@/lib/storefront-copy";
import { getUiText } from "@/lib/i18n/server";
import { Suspense } from "react";
import DiscoveryWorkspace from "@/components/DiscoveryWorkspace";
import { MarketWorkspaceLoading } from "@/components/PublicWorkspaceLoading";
import { getIndependentPublicMarketplace } from "@/lib/public-discovery-cache";
import { hideExamplesOnWeb } from '@/lib/example-visibility-server';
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
  const workspace=tryMarketWorkspaceFromParams(params);
  if(!workspace) {
    return <section className="panel" role="alert"><p>{t('Check your search filters.')}</p><Link className="btn" href="/?view=map">{t('Clear filters')}</Link></section>;
  }
  const {business:initialBusiness,product:initialProduct,mode}=workspace;
  const selectedView=mode==='products'?'search':'map';
  const hideExamples=await hideExamplesOnWeb();
  const [discovery,productDiscovery]=await Promise.all([getIndependentPublicMarketplace('businesses',initialBusiness,hideExamples),getIndependentPublicMarketplace('products',initialProduct,hideExamples)]);

  return <>
    {query.showroom === "inactive" ? <div className="landing-account-notice" role="status">{t("That showroom is unavailable. You can explore other showrooms here.")}</div> : null}
    <DiscoveryWorkspace
      discovery={discovery}
      productDiscovery={productDiscovery}
      initialBusiness={initialBusiness}
      initialProduct={initialProduct}
      initialHideExamples={hideExamples}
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
