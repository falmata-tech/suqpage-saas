'use client';

import { useState } from 'react';
import { copyBrowserText } from '@/lib/browser-clipboard';
import { useUiText } from '@/lib/i18n/ui';

export default function CopyableReference({reference,label}:{reference:string;label:'Report reference'|'Inquiry reference'}) {
  const t = useUiText();
  const [feedback,setFeedback] = useState('');
  return <div className="inline-actions">
    <span>{t(label)} <strong>{reference}</strong></span>
    <button className="small-btn" type="button" onClick={async()=>setFeedback(
      await copyBrowserText(reference) ? 'Reference copied.' : 'Select the reference to copy it.',
    )}>{t('Copy reference')}</button>
    {feedback && <span role="status">{t(feedback)}</span>}
  </div>;
}
