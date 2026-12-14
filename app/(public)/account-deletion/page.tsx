import Link from "next/link";
import { getUiText } from "@/lib/i18n/server";
import { ACCOUNT_DELETION_EMAIL_HREF, PLATFORM_SUPPORT_EMAIL } from "@/lib/platform-contact";

export default async function AccountDeletion() {
  const t = await getUiText();
  return <>
    <article className="public-document">
      <div className="legal">


        <h1>{t("Delete your AfricMade account")}</h1>
        <p>{t("Send your request from the email you use to sign in. Include your showroom link, if you have one.")}</p>
        <p>{t("Our team will verify your identity and confirm the data to be removed before deleting your account.")}</p>
        <a className="btn brand" href={ACCOUNT_DELETION_EMAIL_HREF}>{t("Email deletion request")}</a>
        <p><a href={`mailto:${PLATFORM_SUPPORT_EMAIL}`}>{PLATFORM_SUPPORT_EMAIL}</a></p>
        <Link href="/privacy">{t("Privacy notice")}</Link>
      </div>
    </article>

  </>;
}
