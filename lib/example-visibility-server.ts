import { cookies } from 'next/headers';
import { examplePreferenceKey, hidesExamples } from './example-visibility';

export async function hideExamplesOnWeb() {
  return hidesExamples((await cookies()).get(examplePreferenceKey)?.value);
}
