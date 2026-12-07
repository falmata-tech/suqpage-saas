import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {build} from 'esbuild';

type State={allowed:boolean;reads:number;checks:number;duringRead:()=>void;changed:boolean;missing:boolean};
test('BE-018 web and native private files recheck access and exact metadata after slow storage',async()=>{
 for(const native of [false,true]){
  const state:State={allowed:true,reads:0,checks:0,duringRead:()=>{},changed:false,missing:false};
  const entry=native?'lib/mobile/support-attachments.ts':'app/api/support/[conversationId]/attachments/[attachmentId]/route.ts';
  const built=await build({entryPoints:[entry],bundle:true,write:false,format:'cjs',platform:'node',external:['next/server'],plugins:[{name:'private-read-ports',setup(b){
   b.onResolve({filter:/^(?:@\/lib\/(?:auth|support|support-media)|\.\.\/(?:support|support-media)|\.\/http)$/},a=>({path:a.path,namespace:'ports'}));
   b.onLoad({filter:/.*/,namespace:'ports'},a=>({contents:a.path.endsWith('/auth')?`export const apiUser=async()=>({id:7,access_role:'team_member'});`:a.path.endsWith('/support')?`
    export const getSupportAttachment=async()=>{state.checks++;if(!state.allowed)throw Error('denied');return {storage_key:state.changed?'different-file':'same-file',mime_type:'application/pdf',original_name:'evidence.pdf',byte_size:4};};
    export const createSupportConversation=()=>{},getSupportConversation=()=>{},postSupportMessage=()=>{};`
    :a.path.endsWith('/support-media')?`
    export const readSupportAttachment=async()=>{state.reads++;await Promise.resolve();state.duringRead();return state.missing?null:{bytes:new Uint8Array([1,2,3,4]),contentLength:4};};
    export const stageSupportAttachment=()=>{},MAX_SUPPORT_ATTACHMENT_BYTES=100;export class SupportAttachmentError extends Error{}`
    :`export const boundedBody=()=>{};export class MobileError extends Error{constructor(message,status){super(message);this.status=status;}}`,loader:'js'}));
  }}]});
  const module={exports:{} as {GET:(r:Request,c:{params:Promise<{conversationId:string;attachmentId:string}>})=>Promise<Response>;nativeSupportAttachment:(a:unknown,c:number,id:number)=>Promise<Response>}};
  vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports,require:createRequire(import.meta.url),state,Response,Uint8Array,encodeURIComponent});
  const read=async()=>{try{return native?await module.exports.nativeSupportAttachment({id:7},1,2):await module.exports.GET(new Request('http://local/api/support/1/attachments/2'),{params:Promise.resolve({conversationId:'1',attachmentId:'2'})});}catch(e){
   assert.ok(native,'The web adapter returns its own denial response');
   const error=e as {message?:string;status?:number};
   assert.ok(error.message==='denied'||error.status===404,'Only the expected authorization/not-found rejection counts as a denial');
   return new Response(null,{status:404});
  }};
  const reset=()=>{Object.assign(state,{allowed:true,reads:0,checks:0,changed:false,missing:false,duringRead:()=>{}});};
  let response=await read();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'private, no-store');assert.equal((await response.arrayBuffer()).byteLength,4);
  reset();state.allowed=false;response=await read();assert.equal(response.status,404);assert.equal(state.reads,0,'Deny before accessing private storage');
  reset();state.duringRead=()=>{state.allowed=false;};response=await read();assert.equal(response.status,404,(native?'native':'web')+' access revoked during storage must deny bytes');assert.ok(!response.headers.get('content-disposition'));
  reset();state.duringRead=()=>{state.changed=true;};response=await read();assert.equal(response.status,404,'Do not serve old bytes under a changed attachment association');
  reset();state.missing=true;response=await read();assert.equal(response.status,404);
 }
});
