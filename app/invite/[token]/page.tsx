import LanguageSelector from "@/components/LanguageSelector";

import { getUiText } from "@/lib/i18n/server";
import { getLocale } from "next-intl/server";
import { parseLocale } from "@/lib/i18n/core";
import { authDriver } from "@/lib/config";
import NavigationTrail from "@/components/NavigationTrail";
import PublicMobileNavigation from "@/components/PublicMobileNavigation";
import { redeemInvitationAction } from "@/app/invitation-actions";
import { getActiveInvitation } from "@/lib/invitations";

export const dynamic = "force-dynamic";

const maskEmail = (email:string) => {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}${"•".repeat(Math.max(2, Math.min(6, name.length - 2)))}@${domain}`;
};

export default async function InvitationPage({ params, searchParams }: { params:Promise<{token:string}>; searchParams:Promise<{error?:string}> }) {
  const t = await getUiText();
  const locale = parseLocale(await getLocale());
  const managed = authDriver() === "supabase";
  const token = (await params).token;
  const query = await searchParams;
  const invitation = await getActiveInvitation(token);
  const errors: Record<string,string> = {
    mismatch: "The passwords do not match.",
    expired: "This invitation expired or was replaced. Ask AfricMade for a new link.",
    replayed: "This invitation has already been used.",
    conflict: "An account already exists for this email. Contact AfricMade for help.",
    invalid: "The invitation could not be accepted.",
  };
  const errorMessage = typeof query.error === "string" && Object.hasOwn(errors, query.error)
    ? errors[query.error]
    : errors.invalid;
  return <><LanguageSelector /><main className="invite-page public-mobile-page"><div className="invite-card">
    <NavigationTrail items={[{label:t("AfricMade"),href:"/"},{label:t("Owner invitation")}]} fallback="/"/>
    {!invitation ? <><span className="eyebrow">{t("Invitation unavailable")}</span><h1>{t("Ask AfricMade for a new invitation")}</h1><p>{t("This link is invalid, expired, already used, or was replaced for your protection.")}</p><a className="btn secondary" href="/">{t("Return home")}</a></> : <>
      <span className="eyebrow">{t("Private owner invitation")}</span><h1>{t("Join")}{" "}{invitation.business_name}</h1><p>{t("Use this invitation to set up your account and manage your showroom, products and customer inquiries.")}</p>
      <div className="invite-summary"><div><small>{t("Account email")}</small><strong>{maskEmail(invitation.email)}</strong></div><div><small>{t("Link expires")}</small><strong>{new Date(invitation.expires_at).toLocaleString(locale, { hour12: true, timeZoneName: "short" })}</strong></div></div>
      {query.error && <p className="error" role="alert">{t(errorMessage)}</p>}
      <form action={redeemInvitationAction} className="form-grid"><input type="hidden" name="token" value={token}/><div className="field full"><label htmlFor="invite-account-name">{t("Your name")}</label><input id="invite-account-name" name="name" autoComplete="name" required maxLength={100}/></div>{!managed ? <><div className="field"><label htmlFor="invite-password">{t("Password")}</label><input id="invite-password" type="password" name="password" autoComplete="new-password" minLength={12} required/></div><div className="field"><label htmlFor="invite-confirm">{t("Confirm password")}</label><input id="invite-confirm" type="password" name="confirmPassword" autoComplete="new-password" minLength={12} required/></div><div className="field full"><small>{t("Use 12–128 characters with upper-case, lower-case, and a number.")}</small></div></> : null}<div className="field full"><button className="btn brand">{managed ? t("Accept invitation and sign in") : t("Set up your account")}</button></div></form>
    </>}
  </div></main><PublicMobileNavigation /></>;
}
