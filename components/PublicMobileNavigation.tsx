"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {Store,Star,Info} from "lucide-react";
import {useUiText} from "@/lib/i18n/ui";
import NavigationPendingIndicator from "@/components/NavigationPendingIndicator";
import {PwaInstallButton} from './PwaInstall';
export default function PublicMobileNavigation({signedIn=false,onboarding=false,dashboardHref="/dashboard"}:{signedIn?:boolean;onboarding?:boolean;dashboardHref?:string}){
 const t=useUiText(),path=usePathname();
 const visible=[{href:"/",label:"Showrooms",icon:Store,active:path==="/"||path==="/discover"||path.startsWith("/@")},{href:"/featured",label:"Featured",icon:Star,active:path==="/featured"},{href:"/about",label:"About",icon:Info,active:path==="/about"||["/privacy","/terms","/account-deletion"].includes(path)}];
 return <nav style={{gridTemplateColumns:`repeat(${visible.length+1}, minmax(0, 1fr))`}} className="public-mobile-tabs" aria-label={t("AfricMade application navigation")}>{visible.map(({href,label,icon:Icon,active})=><Link key={label} href={href} aria-current={active?"page":undefined}><Icon aria-hidden="true" size={21}/><span>{t(label)}</span><NavigationPendingIndicator label={t(label)}/></Link>)}<PwaInstallButton compact/></nav>;
}
