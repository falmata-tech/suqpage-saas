"use client";
import { InstallChoices } from "@/components/PwaInstall";
import HeaderAccount from './HeaderAccount';
import { useUiText } from "@/lib/i18n/ui";


import LanguageSelector from "@/components/LanguageSelector";
import Link from "next/link";
import { FileText, Info, Store, Shield, Star } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import AfricMadeBrand from "@/components/AfricMadeBrand";
import NavigationPendingIndicator, { NavigationPendingMain, NavigationPendingProvider } from "@/components/NavigationPendingIndicator";
import PublicMobileNavigation from "@/components/PublicMobileNavigation";
import { PublicActionDockProvider } from "@/components/PublicActionDock";
import {publicInquiryPlacement} from "@/lib/public-transport-placement";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import {showPublicSiteFooter} from "@/lib/public-site-footer";

const exploreDestinations = [
  { href: "/", label: "Showrooms", icon: Store },
  { href: "/featured", label: "Featured", icon: Star },
] as const;

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" || pathname === "/discover" : pathname === href || pathname.startsWith(`${href}/`);
}

function PublicAppFrameContent({ children, signedIn, accountName, dashboardHref="/dashboard" }: { children: ReactNode; signedIn: boolean;accountName?:string;dashboardHref?:string }) {
  const t = useUiText();
  const pathname = usePathname();
  const showroomOpen = pathname.startsWith("/@");

  return <PublicActionDockProvider marketplace marketInline={pathname==="/"} enabled={publicInquiryPlacement(pathname,"web")==="shell"}><div className={`public-app-shell${showroomOpen ? " public-app-shell-showroom" : ""}`}>
    <header className="public-app-header">
      <AfricMadeBrand className="public-app-brand" />
      <LanguageSelector />
      <HeaderAccount signedIn={signedIn} name={accountName} href={dashboardHref}/>
    </header>
    <aside className="public-app-rail">
      <section className="public-app-rail-group">
        <span>{t("Explore")}</span>
        <nav aria-label={t("Explore AfricMade")}>
          {exploreDestinations.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? "page" : undefined}>
            <Icon aria-hidden="true" />
            <span>{t(label)}</span>
            <NavigationPendingIndicator label={t(label)} />
          </Link>)}
        </nav>
      </section>
      <section className="public-app-rail-group public-app-rail-information">
        <span>{t('Information')}</span><nav aria-label={t('Information')}>
          {[{href:'/about',label:'About',icon:Info},{href:'/privacy',label:'Privacy',icon:Shield},{href:'/terms',label:'Terms',icon:FileText}].map(({href,label,icon:Icon})=><Link key={href} href={href} aria-current={isCurrent(pathname,href)?'page':undefined}><Icon aria-hidden="true"/><span>{t(label)}</span><NavigationPendingIndicator label={t(label)}/></Link>)}
        </nav>
      </section>
      <InstallChoices />
    </aside>
    <NavigationPendingMain className={`public-app-main${showroomOpen ? " public-app-showroom-main" : ""}`}>{children}{showPublicSiteFooter(pathname)&&<PublicSiteFooter/>}</NavigationPendingMain>
    {showroomOpen ? null : <PublicMobileNavigation signedIn={signedIn} dashboardHref={dashboardHref} />}
  </div></PublicActionDockProvider>;
}

export default function PublicAppFrame(props: { children: ReactNode; signedIn: boolean;accountName?:string;dashboardHref?:string }) {
  return <NavigationPendingProvider><PublicAppFrameContent {...props} /></NavigationPendingProvider>;
}
