import {ExampleBadge} from './ExampleVisibility';
import { Attachment, pickSupportFile, supportMessageForm, type PickedSupportFile } from "./support-files";
import { inquiryReference } from "../../../lib/inquiry-reference";
import { inquiryContactLinks } from "../../../lib/inquiry-contact-links";
import React, { useState, useCallback, useEffect, useRef } from "react";
import { View, AppState, Pressable } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Crypto from "expo-crypto";
import type { Page, Inquiry, Conversation, Message } from "@africmade/contracts";
import { useApp, useLoad } from "./runtime";
import { Copy, Card, Field, Button, Chip, Status, s, openLink } from "./ui";
import { useAction, ActionStatus } from "./owner-forms";
import ChatReadSentinel,{ChatReadTranscript} from './ChatReadSentinel';
import { supportIdlePresentation } from '../../../lib/support-idle-contract';
import {clientChatPresentation,type ClientChatSnapshot} from '../../../lib/support-client-state';
import ResourceLoading from './ResourceLoading';
export function Inquiries({focusId}:{focusId?:string}={}) {
  const {t,ownerRequest,locale,exampleVisibility}=useApp(),action=useAction();
  const [page,setPage]=useState(1),[query,setQuery]=useState(""),[status,setStatus]=useState(""),[focus,setFocus]=useState(focusId||""),[focused,setFocused]=useState(false);
  const hideExamples=Boolean(exampleVisibility?.hideExamples);
  const [practiceOpen,setPracticeOpen]=useState(false);
  const acknowledged=useRef(new Set<number>());
  useEffect(()=>{setFocus(focusId||"");},[focusId]);
  useFocusEffect(useCallback(()=>{setFocused(true);return()=>setFocused(false);},[]));
  const load=useLoad(()=>ownerRequest<Page<Inquiry>&{practiceInquiry?:boolean}>(`owner/inquiries?page=${focus?1:page}&q=${focus?"":encodeURIComponent(query)}&status=${focus?"":status}&inquiry=${encodeURIComponent(focus)}${hideExamples?"&examples=0":""}`),[page,query,status,focus,hideExamples]);
  const detail=focus?load.data?.items.find(item=>String(item.id)===focus):undefined;
  useEffect(()=>{
    if(!focused||!detail||detail.readAt||acknowledged.current.has(detail.id))return;
    let disposed=false;
    const frame=requestAnimationFrame(()=>{
      if(disposed||AppState.currentState!=="active"&&AppState.currentState!==null)return;
      acknowledged.current.add(detail.id);
      void ownerRequest(`owner/inquiries/${detail.id}`,{action:"read"}).then(()=>{if(!disposed)load.reload();}).catch(()=>{acknowledged.current.delete(detail.id);});
    });
    return()=>{disposed=true;cancelAnimationFrame(frame);};
  },[focused,detail?.id,detail?.readAt]);
  return <>
    <Copy big heading>{t("Inbox")}</Copy><Copy muted>{t("Customer inquiries, selected products and contact details.")}</Copy>
    {focus?<Button secondary label={t("Back to inbox")} onPress={()=>setFocus("")}/>:<View style={s.wrap}>{["","follow_up","new","contacted","confirmed","closed","cancelled"].map(value=><Chip key={value} label={t(value==="follow_up"?"Needs follow-up":value?value[0].toUpperCase()+value.slice(1):"All")} selected={value===status} onPress={()=>{setStatus(value);setPage(1);}}/>)}</View>}
    {!focus&&<Field label={t("Customer, phone, product or reference")} value={query} maxLength={120} onChangeText={value=>{setQuery(value);setPage(1);}}/>}
    <ResourceLoading load={load} variant="rows"/><ActionStatus state={action}/>
    {detail?<Card><Copy big heading>{detail.customerName}</Copy>{detail.isExample&&<ExampleBadge/>}<Copy selectable>{t("Inquiry reference")} · {inquiryReference(detail.id)}</Copy><Copy muted>{new Date(detail.createdAt).toLocaleString(locale)}</Copy><Copy selectable>{detail.contact}</Copy>
      <View style={s.wrap}>{inquiryContactLinks(detail.contactMethod,detail.contact).map(link=><Button key={link.label} secondary label={t(link.label)} onPress={()=>void action.run(()=>openLink(link.href))}/>)}</View>
      <Copy big>{t("Customer message")}</Copy><Copy selectable>{detail.note}</Copy>
      {detail.items.map((item,index)=><View key={index} style={{gap:6}}><Copy big>{item.name}</Copy><Copy>{t("Quantity:")} {item.quantity||t("Open for discussion")}</Copy>{Object.keys(item.options||{}).length>0&&<Copy>{Object.entries(item.options).map(([k,v])=>`${k}: ${v}`).join(" · ")}</Copy>}</View>)}
      <Copy>{t("Inquiry status")}</Copy><View style={s.wrap}>{["new","contacted","confirmed","closed","cancelled"].map(value=><Chip key={value} label={t(value[0].toUpperCase()+value.slice(1))} selected={value===detail.status} onPress={()=>void action.run(async()=>{await ownerRequest(`owner/inquiries/${detail.id}`,{status:value});load.reload();})}/>)}</View>
    </Card>:!focus?load.data?.items.map(item=><Card key={item.id}><Copy big>{item.customerName}</Copy>{item.isExample&&<ExampleBadge/>}<View style={s.wrap}>{!item.readAt&&<Copy>{t("Unread")}</Copy>}<Copy>{t(item.status)}</Copy></View><Copy>{item.note.slice(0,140)}</Copy><Copy muted>{new Date(item.createdAt).toLocaleString(locale)}</Copy><Button secondary label={t("Open inquiry")} onPress={()=>setFocus(String(item.id))}/></Card>):null}
    {!focus&&load.data?.practiceInquiry&&<Card><ExampleBadge/><Button secondary label={t(practiceOpen?'Close':'Customer message')} onPress={()=>setPracticeOpen(value=>!value)}/>{practiceOpen&&<Copy>{t("Could you tell me how many you can supply and when they would be ready?")}</Copy>}</Card>}
    {!load.loading&&!load.error&&load.data&&!load.data.practiceInquiry&&!load.data.items.length&&<Copy>{t(focus?"Inquiry not found.":"No inquiries yet.")}</Copy>}
    {!focus&&load.data&&load.data.pages>1&&<View style={s.row}><Button secondary label={t("Previous")} disabled={page<=1} onPress={()=>setPage(p=>p-1)}/><Copy>{load.data.page} / {load.data.pages}</Copy><Button secondary label={t("Next")} disabled={page>=load.data.pages} onPress={()=>setPage(p=>p+1)}/></View>}
  </>;
}
function openSupportThread(id: number) {
  router.push({ pathname: "/owner/[section]", params: { section: "chat", id, returnTo: "support" } });
}

export function SupportList() {
  const { t, ownerRequest,exampleVisibility } = useApp();
  const hideExamples=Boolean(exampleVisibility?.hideExamples);
  const action = useAction();
  const [page, setPage] = useState(1);
  const [composing, setComposing] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState<PickedSupportFile | null>(null);
  const [key, setKey] = useState(() => Crypto.randomUUID());
  const load = useLoad(
    () => ownerRequest<Page<Conversation>>("owner/support?page=" + page+(hideExamples?"&examples=0":"")),
    [page,hideExamples],
    true,
  );

  function send() {
    void action.run(async () => {
      const result = attachment
        ? await ownerRequest<{ id: number }>(
            "owner/support", undefined, await supportMessageForm(attachment, message, key, subject),
          )
        : await ownerRequest<{ id: number }>("owner/support", { subject, message, idempotencyKey: key });
      setKey(Crypto.randomUUID());
      setSubject("");
      setMessage("");
      setAttachment(null);
      setComposing(false);
      if (page === 1) load.reload();
      else setPage(1);
      openSupportThread(result.id);
    }, "");
  }

  if (composing) return (
    <>
      <Copy big heading>{t("Start a conversation")}</Copy>
      <Card>
        <Field label={t("Subject")} value={subject} onChangeText={setSubject} maxLength={120} editable={!action.busy}/>
        <Field label={t("Message")} value={message} onChangeText={setMessage} maxLength={4000} multiline editable={!action.busy}/>
        {attachment && <Copy>{attachment.name}</Copy>}
        <Button secondary wrapLabel disabled={action.busy} label={t(attachment ? "Remove" : "Attach file")} onPress={() => {
          if (attachment) setAttachment(null);
          else void action.run(async () => {
            const file = await pickSupportFile();
            if (file) setAttachment(file);
          }, "");
        }}/>
        <ActionStatus state={action}/>
        <Button wrapLabel disabled={action.busy || !subject.trim() || !message.trim()} label={t("Send to AfricMade support")} onPress={send}/>
        <Button secondary wrapLabel disabled={action.busy} label={t("Back to support inbox")} onPress={() => setComposing(false)}/>
      </Card>
    </>
  );

  return (
    <>
      <View style={{ gap: 6 }}>
        <Copy big heading>{t("Support")}</Copy>
        <Copy muted>{t("Keep questions and replies together with your AfricMade account.")}</Copy>
      </View>
      <Button wrapLabel label={t("Start a conversation")} onPress={() => setComposing(true)}/>
      <ResourceLoading load={load} variant="rows"/>
      {load.data?.items.map(conversation => {
        const status = t(clientChatPresentation(conversation).statusKey);
        const unread = conversation.unread ? t("Unread") : "";
        return (
          <Pressable
            key={conversation.id}
            accessibilityRole="button"
            accessibilityLabel={[conversation.subject, conversation.isExample?t("Example"):"", unread, status].filter(Boolean).join(", ")}
            onPress={() => openSupportThread(conversation.id)}
            style={({ pressed }) => [s.card, { gap: 6, opacity: pressed ? 0.75 : 1 }]}
          >
            <Copy muted>{conversation.publicRef}</Copy>
            <Copy big>{conversation.subject}</Copy>{conversation.isExample&&<ExampleBadge/>}
            <View style={s.wrap}>
              {conversation.unread && <Copy>{unread}</Copy>}
              <Copy muted>{status}</Copy>
            </View>
          </Pressable>
        );
      })}
      {!load.loading && !load.error && load.data?.items.length === 0 && <Copy muted>{t("No support conversations yet.")}</Copy>}
      {load.data && load.data.pages > 1 && (
        <View style={s.wrap}>
          <Button secondary label={t("Previous")} disabled={page <= 1} onPress={() => setPage(page - 1)}/>
          <Button secondary label={t("Next")} disabled={page >= load.data.pages} onPress={() => setPage(page + 1)}/>
        </View>
      )}
    </>
  );
}
export function OwnerChat({ id }: { id: string }) {
  const { t, ownerRequest, locale,session,exampleVisibility } = useApp(),
    action = useAction();
  const hideExamples=Boolean(exampleVisibility?.hideExamples);
  const [attachment,setAttachment]=useState<PickedSupportFile|null>(null);
  const [message, setMessage] = useState(""),
    [key, setKey] = useState(() => Crypto.randomUUID());
  type Thread = {
    conversation: ClientChatSnapshot & { isExample?:boolean; subject: string; assistanceCategory?:string; publicRef?:string;idleWarningAt?:number|null;idleEndsAt?:number|null;idleEndedAt?:number|null };
    messages: Message[];
  };
  const [data,setData]=useState<Thread|null>(null),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState(''),[revision,setRevision]=useState(0);
  const current=useRef(data);current.current=data;
  const version=useRef(0),focused=useRef(false),reading=useRef(false),commandBusy=useRef(false);
  const reload=()=>{setLoading(true);setRevision(value=>value+1);};
  const load={data,loading,error:loadError,reload};
  const idle=data?supportIdlePresentation(data.conversation,Date.now()):{warning:false,autoEnded:false};
  const presentation=data?clientChatPresentation(data.conversation):null;
  useEffect(()=>{current.current=null;setData(null);setMessage('');setAttachment(null);setLoadError('');setLoading(true);},[id]);
  useFocusEffect(
    useCallback(() => {
      focused.current=true;
      let stopped = false;
      let timer: ReturnType<typeof setTimeout>;
      let failures = 0,settled=false;
      async function poll() {
        if(stopped)return;
        const generation=version.current,expectedRef=current.current?.conversation.publicRef;
        if (!reading.current&&!commandBusy.current&&(AppState.currentState === "active" || AppState.currentState === null)&&(typeof document==='undefined'||!document.hidden)) {
          reading.current=true;
          try {
            const value = await ownerRequest<Thread>("owner/support/" + id+(hideExamples?"?examples=0":""));
            if (!stopped&&generation===version.current) {
              if(value.conversation.assistanceCategory==='shipment_observation'){current.current=null;setData(null);setLoading(false);router.replace({pathname:'/owner/[section]',params:{section:'transport',id,returnTo:'profile'}});return;}
              if(expectedRef&&value.conversation.publicRef!==expectedRef)throw Error('Support could not be updated.');
              current.current=value;setData(value);setLoadError('');setLoading(false);
              settled=true;
              failures = 0;
            }
          } catch(error) {
            if(!stopped&&generation===version.current){failures++;setLoading(false);setLoadError(error instanceof Error?error.message:'Please try again.');}
          }finally{reading.current=false;}
        }
        if (!stopped)
          timer = setTimeout(poll, settled&&current.current?.conversation.status==='closed'?30000:Math.min(30000, 5000 * 2 ** Math.min(failures,3)));
      }
      void poll();
      return () => {
        stopped = true;
        focused.current=false;version.current++;
        clearTimeout(timer);
      };
    }, [id,ownerRequest,revision,hideExamples]),
  );
  function runCommand(work:()=>Promise<void>,after?:()=>void){
    if(commandBusy.current||loading||!data)return;
    commandBusy.current=true;const generation=++version.current;
    void action.run(async()=>{
      try{await work();if(!focused.current||generation!==version.current)return false;after?.();}
      catch(error){if(focused.current&&generation===version.current)throw error;return false;}
      finally{commandBusy.current=false;if(focused.current&&generation===version.current)reload();}
    },'');
  }
  return (
    <>
      <ResourceLoading load={load} variant="thread"/>
      {load.data && (
        <>
          <Copy big heading>{load.data.conversation.subject}</Copy>{load.data.conversation.isExample&&<ExampleBadge/>}
          <Copy muted>
            {t(presentation!.statusKey)}
          </Copy>
          {presentation?.joined?<Copy muted>{t(presentation.joined.key,presentation.joined.values)}</Copy>:null}
          {load.data.conversation.publicRef?<Copy muted>{load.data.conversation.publicRef}</Copy>:null}
          {!loading&&idle.warning?<Copy>{t('This chat will end soon. Send a message to keep it open.')}</Copy>:null}
          {idle.autoEnded?<Copy>{t('This chat ended because we did not hear back. Your messages are saved.')}</Copy>:null}
          <ChatReadTranscript identity={`${session?.user.id??''}:${id}:${load.data.conversation.publicRef??''}`} active={!loading&&!loadError} onRead={async messageId=>{if(!focused.current||current.current?.conversation.publicRef!==load.data?.conversation.publicRef)return;await ownerRequest('owner/support/'+id,{action:'read',messageId,publicRef:load.data?.conversation.publicRef});}}>
          {load.data.messages.map((m) => (
            <Card key={m.id}>
              <Copy muted>
                {m.senderName} ·{" "}
                {new Date(Number(m.createdAt)).toLocaleTimeString(locale, {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}
              </Copy>
              {m.isExample&&!load.data?.conversation.isExample&&<ExampleBadge/>}<Copy>{m.body}</Copy>
              {m.attachment&&<Attachment conversationId={id} file={m.attachment}/>}
              {m.sender==='owner'?<Copy muted>{t(m.read?'Read':'Sent')}</Copy>:null}
              {m.sender==='staff'?<ChatReadSentinel messageId={m.id}/>:null}
            </Card>
          ))}
          </ChatReadTranscript>
          <ActionStatus state={action} />
          {load.data.conversation.status === "closed" ? (
            <Button
              label={t(idle.autoEnded?(action.busy?'Resuming…':'Resume chat'):"Reopen")}
              disabled={action.busy||loading}
              onPress={() =>
                runCommand(async () => {
                  await ownerRequest("owner/support/" + id, {
                    action: "reopen",
                  });
                })
              }
            />
          ) : (
            <>
              <Field
                label={t("Message")}
                multiline
                value={message}
                onChangeText={setMessage}
                editable={!action.busy&&!loading}
              />
              {attachment&&<><Copy>{attachment.name}</Copy><Button secondary label={t("Remove")} onPress={()=>setAttachment(null)}/></>}
              <Button secondary disabled={action.busy} label={t("Attach file")} onPress={()=>void action.run(async()=>{const file=await pickSupportFile();if(file)setAttachment(file);},"")}/>
              <Button
                disabled={action.busy || loading || !message.trim()}
                label={t("Send reply")}
                onPress={() =>
                  runCommand(async () => {
                    if(attachment){await ownerRequest(`owner/support/${id}/attachments`,undefined,await supportMessageForm(attachment,message,key));}
                    else await ownerRequest("owner/support/" + id, {action:"message",message,idempotencyKey:key});
                  },()=>{
                    setAttachment(null);
                    setMessage("");
                    setKey(Crypto.randomUUID());
                  })
                }
              />
              <Button
                secondary
                disabled={action.busy||loading}
                label={t("End chat")}
                onPress={() =>
                  runCommand(async () => {
                    await ownerRequest("owner/support/" + id, {
                      action: "close",
                    });
                  })
                }
              />
            </>
          )}
        </>
      )}
    </>
  );
}
