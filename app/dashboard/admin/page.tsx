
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
  Flag,
  ShieldCheck,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { requireUser } from "@/lib/auth";
import { hasCapability } from "@/lib/capabilities";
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

  const [counts,work,locale,producerCases] = await Promise.all([
    getPlatformCounts(),getPlatformAdminAttention(user),getLocale(),producerCasesRequiringDecision(user),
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
      detail: "",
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
      detail: "",
      icon: UserCog,
    },
    {
      href: "/dashboard/admin/featured-schedule",
      label: t("Featured schedule"),
      value: null,
      detail: "",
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
      <div className={styles.workAreas}>
        {[
          {label:t('Manage'),items:[destinations[1],
            {href:'/dashboard/reports',label:t('Listing reports'),value:null,detail:'',icon:Flag},
            {href:'/dashboard/verification',label:t('Producer verification'),value:null,detail:'',icon:ShieldCheck},
            {href:'/dashboard/support/agents',label:t('Workload & availability'),value:null,detail:'',icon:UserCog},
          ]},
          {label:t('Administration'),items:[destinations[0],destinations[2],destinations[3]]},
        ].map(group=><section key={group.label} aria-label={group.label}>
          <h2>{group.label}</h2><nav className="task-directory" aria-label={group.label}>
            {group.items.map(({icon:Icon,...destination})=><Link className="task-directory-row" href={destination.href} key={destination.href}>
              <Icon aria-hidden="true" size={21}/><span className={styles.destination}><strong>{destination.label}</strong>{destination.detail&&<small>{destination.detail}</small>}</span>
              {destination.value===null?<ArrowRight aria-hidden="true" size={18}/>:<b>{destination.value}</b>}
            </Link>)}
          </nav>
        </section>)}
      </div>
    </DashboardShell>
  );
}
