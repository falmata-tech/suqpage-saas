import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {build} from 'esbuild';
import {renderToStaticMarkup} from 'react-dom/server';
import {createUiText,enabledLocales} from '../lib/i18n/core';

test('FE-049 owner invitations translate recovery and account actions without exposing query text',async()=>{
 const errors=['mismatch','expired','replayed','conflict','invalid','untrusted-query-text','constructor'];
 const errorMessages=['The passwords do not match.','This invitation expired or was replaced. Ask AfricMade for a new link.','This invitation has already been used.','An account already exists for this email. Contact AfricMade for help.','The invitation could not be accepted.'];
 const result=await build({entryPoints:['app/invite/[token]/page.tsx'],bundle:true,write:false,platform:'node',format:'cjs',external:['react','react/jsx-runtime'],plugins:[{name:'invitation-view-ports',setup(b){
  b.onResolve({filter:/^(?:@\/|next-intl\/)/},args=>({path:args.path,namespace:'ports'}));
  b.onLoad({filter:/.*/,namespace:'ports'},args=>({resolveDir:process.cwd(),contents:
   args.path==='@/lib/i18n/server'?`export const getUiText=async()=>globalThis.__invitationReview.t;`
   :args.path==='next-intl/server'?`export const getLocale=async()=>globalThis.__invitationReview.locale;`
   :args.path==='@/lib/i18n/core'?`export {parseLocale} from './lib/i18n/core';`
   :args.path==='@/lib/config'?`export const authDriver=()=>globalThis.__invitationReview.managed?'supabase':'local';`
   :args.path==='@/lib/invitations'?`export const getActiveInvitation=async()=>globalThis.__invitationReview.invitation;`
   :args.path==='@/app/invitation-actions'?`export const redeemInvitationAction='/controlled-accept-invitation';`
   :`export default()=>null;`}));
 }}]});
 const module={exports:{}};new Function('module','exports','require',result.outputFiles[0].text)(module,module.exports,createRequire(import.meta.url));
 const Page=(module.exports as {default:(props:{params:Promise<{token:string}>;searchParams:Promise<{error:string}>})=>Promise<React.ReactNode>}).default;
 const holder=globalThis as typeof globalThis&{__invitationReview?:unknown};
 try{for(const locale of enabledLocales){
  const t=createUiText(locale==='en'?{}:JSON.parse(fs.readFileSync(`lib/i18n/messages/${locale}.json`,'utf8')));
  const invitation={business_name:'Literal <producer> {value1}',email:'fixture@example.invalid',expires_at:Date.UTC(2030,0,15,12)};
  holder.__invitationReview={t,locale,managed:true,invitation};
  for(const error of errors){const html=renderToStaticMarkup(await Page({params:Promise.resolve({token:'controlled-token'}),searchParams:Promise.resolve({error})}));
   assert.ok(html.includes(t(errorMessages[errors.indexOf(error)]??errorMessages[4])),locale+': translated recovery');
   assert.ok(html.includes(t('Private owner invitation'))&&html.includes(t('Accept invitation and sign in')));
   assert.ok(html.includes('Literal &lt;producer&gt; {value1}'),'Business text remains literal and escaped');
   assert.ok(!html.includes('untrusted-query-text')&&!html.includes('fixture@example.invalid'),'No raw query or full account email');
   assert.ok(html.includes(new Date(invitation.expires_at).toLocaleString(locale,{hour12:true,timeZoneName:'short'})),'Date follows selected interface locale');
  }
  holder.__invitationReview={t,locale,managed:false,invitation};
  const html=renderToStaticMarkup(await Page({params:Promise.resolve({token:'controlled-token'}),searchParams:Promise.resolve({error:'invalid'})}));
  assert.ok(html.includes(t('Set up your account'))&&!html.includes(t('Create business and invitation')),'Legacy acceptance never promises another invitation');
 }}finally{delete holder.__invitationReview;}
});
