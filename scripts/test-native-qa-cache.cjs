const assert=require('node:assert/strict');
const fs=require('node:fs');
const {nativeQaCacheDigest}=require('./native-qa-cache.cjs');
const manifest=JSON.parse(fs.readFileSync('package.json','utf8'));
const nativeHash='a'.repeat(64);
const fingerprint=nativeQaCacheDigest(manifest,nativeHash);
for (const name of ['test','test:workflow','test:new-test','check:inquiry-ui']) {
  assert.equal(nativeQaCacheDigest({...manifest,scripts:{...manifest.scripts,[name]:'node changed-check.cjs'}},nativeHash),fingerprint,name);
}
for (const name of ['build','postinstall','prepare','pretest']) {
  assert.notEqual(nativeQaCacheDigest({...manifest,scripts:{...manifest.scripts,[name]:'node changed-build.cjs'}},nativeHash),fingerprint,name);
}
assert.notEqual(nativeQaCacheDigest({...manifest,overrides:{...manifest.overrides,'extra-native':'2.0.0'}},nativeHash),fingerprint);
assert.notEqual(nativeQaCacheDigest(manifest,'b'.repeat(64)),fingerprint);
assert.throws(()=>nativeQaCacheDigest(manifest,''));
const workflow=fs.readFileSync('.github/workflows/native-android.yml','utf8');
const fingerprintStep=workflow.split('\n').find(line=>line.includes('NATIVE_QA_SOURCE_HASH:'));
for(const value of ['package-lock.json','apps/mobile/assets/**','scripts/patch-mobile-dependencies.cjs']) {
  assert.ok(fingerprintStep?.includes("'"+value+"'"),value);
}
assert.match(workflow,/key: native-qa-apk-v2-.*steps\.native_inputs\.outputs\.digest/);
assert.doesNotMatch(workflow,/restore-keys:/);
assert.equal(workflow.split('\n').filter(line=>line.trimStart().startsWith('paths:')&&line.includes("'scripts/patch-mobile-dependencies.cjs'")).length,2);
console.log('PASS native cache uses the same digest for test commands and a different digest for build, install, dependency or native inputs.');
