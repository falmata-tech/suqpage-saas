import { useState } from 'react';
import { Platform, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { copyBrowserText } from '../../../lib/browser-clipboard';
import { useApp } from './runtime';
import { Button, Copy } from './ui';

export default function ReceiptReference({reference,label}:{reference:string;label:'Report reference'|'Inquiry reference'}) {
  const {t} = useApp();
  const [feedback,setFeedback] = useState('');
  async function copy() {
    try {
      const copied = Platform.OS === 'web'
        ? await copyBrowserText(reference)
        : await Clipboard.setStringAsync(reference);
      setFeedback(copied ? 'Reference copied.' : 'Select the reference to copy it.');
    } catch {
      setFeedback('Select the reference to copy it.');
    }
  }
  return <View style={{gap:6}}>
    <Copy selectable>{t(label)} · {reference}</Copy>
    <Button secondary label={t('Copy reference')} onPress={()=>void copy()}/>
    {feedback ? <Copy>{t(feedback)}</Copy> : null}
  </View>;
}
