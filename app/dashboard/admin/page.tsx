
import styles from "./attention.module.css";
import { getLocale } from "next-intl/server";
import { getPlatformAdminAttention } from "@/lib/platform-admin-attention";
import { getUiText } from "@/lib/i18n/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  ArrowRight,
  Headphones,
  UserCog,
  CalendarClock,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { requireUser } from "@/lib/auth";
import { hasCapability } from "@/lib/capabilities";
import { getDashboardAttention } from "@/lib/dashboard-attention";
import { producerCasesRequiringDecision } from '@/lib/producer-verification-postgres';
import { getPlatformCounts } from "@/lib/scalable-queries";

export const dynamic = "force-dynamic";

export default async function AdminOverview({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const t = await getUiText();
  const user = await requireUser();
  if (!hasCapability(user, "platform:admin")) redirect("/dashboard");
  const query = await searchParams;
  if (["businesses", "clients", "discovery", "staff"].includes(query.view || "")) {
    const destination = query.view === "clients" || query.view === "discovery" ? "/dashboard/admin/businesses" : `/dashboard/admin/${query.view}`;
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (key !== "view" && value) next.set(key, value);
    }
    redirect(`${destination}${next.size ? `?${next}` : ""}`);
  }

  const [counts,attention,work,locale,producerCases] = await Promise.all([
    getPlatformCounts(),getDashboardAttention(user),getPlatformAdminAttention(user),getLocale(),producerCasesRequiringDecision(user),
  ]);
  const now = Date.now();
  const relative = new Intl.RelativeTimeFormat(locale,{numeric:'auto'});
  function age(value:number) {
    const hours = Math.max(0,(now - Number(value))/3_600_000);
    return hours >= 24 ? relative.format(-Math.floor(hours/24),'day') : relative.format(-Math.floor(hours),'hour');
  }
  const tasks = [
    { title:t('Overdue support replies'), items:work.support, href:(id:number)=>'/dashboard/support/'+id, fallback:t('Unassigned') },
    { title:t('Reports needing attention'), items:work.reports, href:(id:number)=>'/dashboard/reports?report='+id, fallback:t('Unassigned') },
    { title:t('Producer cases awaiting approval'), items:producerCases, href:(id:number)=>'/dashboard/verification?case='+id, fallback:t('Platform administrator') },
    { title:t('Pending owner invitations'), items:work.invitations, href:(id:number)=>'/dashboard/access?business='+id, fallback:t('Platform administrator') },
    { title:t('Owner account access issues'), items:work.accounts, href:(id:number)=>'/dashboard/access?business='+id, fallback:t('Platform administrator') },
  ].filter(task=>task.items.length > 0);
  const destinations = [
    {
      href: "/dashboard/admin/businesses",
      label: t("Businesses"),
      value: counts.businesses,
      detail: `${attention.newAccounts || 0} draft account${attention.newAccounts === 1 ? "" : "s"} being set up`,
      icon: Building2,
    },
    {
      href: "/dashboard/support?queue=support",
      label: t("Business support"),
      value: null,
      detail: t("Questions from business owners"),
      icon: Headphones,
    },
    {
      href: "/dashboard/admin/staff",
      label: t("Staff"),
      value: counts.staff,
      detail: "Individual roles and sign-in readiness",
      icon: UserCog,
    },
    {
      href: "/dashboard/admin/featured-schedule",
      label: t("Featured schedule"),
      value: "Daily",
      detail: "Automatic timing and date-specific lineups",
      icon: CalendarClock,
    },

  ];

  return (
    <DashboardShell user={user} business={null}>
      <div className="dashboard-head admin-overview-head">
        <div>
          <span className="eyebrow">{t("Platform overview")}</span>
          <h1>{t("AfricMade administration")}</h1>
        </div>
        <Link className="btn brand" href="/dashboard/clients/new">{t("Add business")}</Link>
      </div>
      <section className="panel" aria-labelledby="platform-attention-heading">
        <h2 id="platform-attention-heading">{t('Needs attention')}</h2>
        {tasks.length ? tasks.map(task=><div className={styles.group} key={task.title}>
          <h3>{task.title}</h3>
          <ul className={styles.tasks}>{task.items.map(item=><li key={item.id} className={styles.task}>
            <Link href={task.href(item.target_id)}>{item.label}</Link>
            <small>{item.owner ?? task.fallback}{item.since !== null && <> · <time dateTime={new Date(Number(item.since)).toISOString()}>{age(item.since)}</time></>}</small>
          </li>)}</ul>
        </div>) : <p>{t('No issues in these queues.')}</p>}
      </section>
      <section className="admin-command-grid" aria-label={t("Platform work areas")}>
        {destinations.map(({ icon: Icon, ...destination }) => (
          <Link className="admin-command" href={destination.href} key={destination.href}>
            <Icon aria-hidden="true" size={20}/>
            <span><strong>{destination.label}</strong><small>{destination.detail}</small></span>
            <b>{destination.value===null?<ArrowRight aria-hidden="true" size={19}/>:destination.value}</b>
          </Link>
        ))}
      </section>
      <section className="admin-quick-actions" aria-labelledby="admin-quick-title">
        <div><span className="eyebrow">{t("Common actions")}</span><h2 id="admin-quick-title">{t("Keep work moving")}</h2></div>
        <div>
          <Link className="small-btn" href="/dashboard/admin/businesses">{t("Manage businesses")}</Link>
          <Link className="small-btn" href="/dashboard/support/agents">{t("Workload & availability")}</Link>
        </div>
      </section>
    </DashboardShell>
  );
}
