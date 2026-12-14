"use client";

import { usePathname } from "next/navigation";
import { useUiText } from "@/lib/i18n/ui";
import ContentSkeleton, { SkeletonNavigation, type ContentSkeletonVariant } from "./ContentSkeleton";
import PublicWorkspaceLoading from "./PublicWorkspaceLoading";
import styles from "./RouteLoading.module.css";

function dashboardVariant(path: string): ContentSkeletonVariant {
  if (/^\/dashboard\/support\/\d+$/.test(path) || path === "/dashboard/transport") return "thread";
  if (/\/(new|edit|settings|cover|handle|email|page-editor|producer-verification|assignments|access|team|plan|manage-businesses)$/.test(path) || /^\/dashboard\/products\/\d+$/.test(path)) return "form";
  if (path === "/dashboard" || path === "/dashboard/admin" || /^\/dashboard\/(profile|account|insights|account-health)(?:\/showroom)?$/.test(path)) return "cards";
  return "rows";
}

export default function RouteLoading({ scope }: { scope: "root" | "public" | "dashboard" }) {
  const path = usePathname() || "/";
  const t = useUiText();
  if (scope === "dashboard") return <section className={styles.dashboard} aria-busy="true">
    <aside className={styles.rail} aria-hidden="true"><SkeletonNavigation/></aside>
    <div className={styles.workspace}><ContentSkeleton variant={dashboardVariant(path)} label={t("Loading…")}/></div>
  </section>;

  let body;
  if (path === "/" || path === "/discover") body = <PublicWorkspaceLoading variant="market"/>;
  else if (path === "/featured") body = <PublicWorkspaceLoading variant="featured"/>;
  else if (path.startsWith("/@") || path.startsWith("/preview/")) body = <PublicWorkspaceLoading variant="page"/>;
  else body = <div className={styles.page} aria-busy="true">
    <ContentSkeleton variant={/^\/(?:login|invite|account-deletion)(?:\/|$)/.test(path) ? "form" : path === "/showrooms" ? "rows" : "article"} label={t("Loading…")}/>
  </div>;
  return scope === "root" ? <div className={styles.root}>{body}</div> : body;
}
