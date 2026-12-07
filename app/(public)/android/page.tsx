import { PLATFORM_SUPPORT_EMAIL } from '@/lib/platform-contact';
import type {Metadata} from 'next';
import Link from 'next/link';
import {Mail, Smartphone} from 'lucide-react';
import {getUiText} from '@/lib/i18n/server';
import {publicSeoUrl} from '@/lib/public-seo';
import styles from './page.module.css';

const invitationEmail=`mailto:${PLATFORM_SUPPORT_EMAIL}?subject=AfricMade%20Android%20beta`;
const playTest='https://play.google.com/apps/testing/com.africmade.app';
export async function generateMetadata():Promise<Metadata>{
  const t=await getUiText();
  return {title:t('Help shape AfricMade for Android'),description:t('We’re inviting 100 people to test digital showrooms, share feedback and help improve the app.'),alternates:{canonical:publicSeoUrl('/android')}};
}
export default async function AndroidBetaPage(){
  const t=await getUiText();
  return <article className={`public-document ${styles.page}`}>
    <header className={styles.hero}>
      <span className={styles.eyebrow}>{t('Android beta')}</span>
      <h1>{t('Help shape AfricMade for Android')}</h1>
      <p>{t('We’re inviting 100 people to test digital showrooms, share feedback and help improve the app.')}</p>
    </header>
    <div className={styles.steps}>
      <section className={styles.invitation}>
        <Mail aria-hidden="true" size={28}/>
        <h2>{t('Request an invitation')}</h2>
        <p>{t('Email us the Google account you use for Google Play. We’ll add you to the tester list and reply when you can join.')}</p>
        <a className="btn brand" href={invitationEmail}>{t('Request an invitation')}</a>
        <a className={styles.email} href={invitationEmail}>{PLATFORM_SUPPORT_EMAIL}</a>
      </section>
      <section>
        <Smartphone aria-hidden="true" size={28}/>
        <h2>{t('Already invited?')}</h2>
        <p>{t('Use your invited Google account, join the test, then install AfricMade.')}</p>
        <a className="btn secondary" href={playTest}>{t('Join the beta on Google Play')}</a>
      </section>
    </div>
    <footer className={styles.browse}>
      <p>{t('Find producers and explore their stories, products and production without an account.')}</p>
      <Link href="/">{t('Browse showrooms while you wait')} <span aria-hidden="true">→</span></Link>
    </footer>
  </article>;
}
