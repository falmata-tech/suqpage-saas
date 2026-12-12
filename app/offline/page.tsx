import LanguageSelector from "@/components/LanguageSelector";

import { getUiText } from "@/lib/i18n/server";
import { useUiText } from "@/lib/i18n/ui";
import Link from "next/link";
import AfricMadeBrand from "@/components/AfricMadeBrand";

export async function generateMetadata() {
  const t = await getUiText();
  return { title: t("You are offline") };
}

export default function OfflinePage() {
  const t = useUiText();
  return <main className="pwa-offline" aria-labelledby="offline-title">
    <div className="pwa-offline-panel">
      <div className="pwa-offline-header"><AfricMadeBrand className="pwa-offline-brand" /><LanguageSelector /></div>
      <span>{t("You are offline")}</span>
      <h1 id="offline-title">{t("AfricMade cannot reach the network.")}</h1>
      <p>{t("Reconnect to refresh AfricMade pages, inquiries, and workspace information.")}</p>
      <Link href="/">{t("Try again")}</Link>
    </div>
  </main>;
}
