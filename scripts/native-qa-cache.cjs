const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');

function nativeQaCacheDigest(manifest, nativeInputDigest) {
  if (!/^[a-f0-9]{64}$/.test(nativeInputDigest || '')) {
    throw new Error('Missing fingerprint for the native QA inputs.');
  }
  // npm ci uses root lifecycle commands. Native prebuild and Gradle are invoked
  // directly. Root verification commands run separately from APK generation.
  const scripts=Object.fromEntries(Object.entries(manifest.scripts || {}).filter(
    ([name]) => name !== 'check:inquiry-ui' && !/^test(?:$|:)/.test(name),
  ));
  return createHash('sha256')
    .update(nativeInputDigest + '\n')
    .update(JSON.stringify({...manifest,scripts}))
    .digest('hex');
}

module.exports={nativeQaCacheDigest};
if (require.main===module) {
  const manifest=JSON.parse(readFileSync('package.json','utf8'));
  console.log('digest=' + nativeQaCacheDigest(manifest,process.env.NATIVE_QA_SOURCE_HASH));
}
