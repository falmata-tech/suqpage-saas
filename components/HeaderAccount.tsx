"use client";

import Link from 'next/link';
import {CircleUserRound, LogIn} from 'lucide-react';
import {useUiText} from '@/lib/i18n/ui';

export default function HeaderAccount({name,href='/dashboard',signedIn=false}:{name?:string;href?:string;signedIn?:boolean}) {
  const t=useUiText();
  const label=signedIn?(name?.trim()||t('Account')):t('Login');
  const Icon=signedIn?CircleUserRound:LogIn;
  return <Link className="header-account" data-signed-in={signedIn ? "true" : undefined} href={signedIn?href:'/login'} aria-label={label} title={label}>
    <Icon aria-hidden="true" size={20}/><span>{label}</span>
  </Link>;
}
