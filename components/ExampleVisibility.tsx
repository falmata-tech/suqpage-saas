'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {useUiText} from '@/lib/i18n/ui';
import {examplePreferenceKey} from '@/lib/example-visibility';

export function useExampleVisibility(initialHidden: boolean, refreshPage = true) {
  const [hideExamples,setHidden]=useState(initialHidden);
  const router=useRouter();
  function setHideExamples(value: boolean) {
    document.cookie=`${examplePreferenceKey}=${value?'1':''}; Path=/; SameSite=Lax; Max-Age=${value?31536000:0}${location.protocol==='https:'?'; Secure':''}`;
    setHidden(value);
    if(refreshPage)router.refresh();
  }
  return {hideExamples,setHideExamples};
}

export function ExampleVisibilitySetting({initialHidden}: {initialHidden:boolean}) {
  const t=useUiText();
  const {hideExamples,setHideExamples}=useExampleVisibility(initialHidden);
  return <label className="example-toggle"><input type="checkbox" checked={!hideExamples} onChange={event=>setHideExamples(!event.target.checked)}/>{t('Show examples')}</label>;
}
