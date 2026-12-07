import type { SessionUser } from '../types';
import { createSupportConversation, getSupportAttachment, getSupportConversation, postSupportMessage } from '../support';
import { stageSupportAttachment, readSupportAttachment, MAX_SUPPORT_ATTACHMENT_BYTES, SupportAttachmentError } from '../support-media';
import { boundedBody, MobileError } from './http';
export async function nativeSupportAttachment(actor:SessionUser,conversationId:number,attachmentId:number){
 const attachment=await getSupportAttachment(actor,conversationId,attachmentId);
 const media=await readSupportAttachment(attachment.storage_key,attachment.mime_type);
 if(!media)throw new MobileError('Attachment was not found.',404);
 const current=await getSupportAttachment(actor,conversationId,attachmentId);
 if(current.storage_key!==attachment.storage_key||current.mime_type!==attachment.mime_type||
   current.original_name!==attachment.original_name||current.byte_size!==attachment.byte_size)
   throw new MobileError('Attachment was not found.',404);
 return new Response(new Uint8Array(media.bytes),{headers:{'Content-Type':attachment.mime_type,'Content-Length':String(media.contentLength),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(attachment.original_name)}`}});
}
async function submitSupportAttachment<T extends { duplicate: boolean }>(
  request: Request,
  fields: string[],
  submit: (form: FormData, attachment: NonNullable<Awaited<ReturnType<typeof stageSupportAttachment>>>) => Promise<T>,
) {
  const type = request.headers.get('content-type') || '';
  if (!type.startsWith('multipart/form-data;')) throw new MobileError('Choose a file.', 415);
  const form = await new Response(
    await boundedBody(request, MAX_SUPPORT_ATTACHMENT_BYTES + 24000),
    { headers: { 'Content-Type': type } },
  ).formData().catch(() => { throw new MobileError('Choose a file.'); });
  if ([...form.keys()].some(key => !fields.includes(key)) || fields.some(key => form.getAll(key).length > 1)) {
    throw new MobileError('Unsupported fields.');
  }

  let staged: Awaited<ReturnType<typeof stageSupportAttachment>> = null;
  try {
    staged = await stageSupportAttachment(form.get('attachment'));
    if (!staged) throw new MobileError('Choose a file.');
    const result = await submit(form, staged);
    if (result.duplicate) await staged.discard();
    return result;
  } catch (error) {
    await staged?.discard().catch(() => {});
    if (error instanceof SupportAttachmentError) throw new MobileError(error.message);
    throw error;
  }
}

export async function nativeSupportCreate(request: Request, actor: SessionUser) {
  return submitSupportAttachment(request, ['subject', 'message', 'idempotencyKey', 'attachment'],
    (form, attachment) => createSupportConversation(actor, {
      subject: form.get('subject'),
      message: form.get('message'),
      idempotencyKey: form.get('idempotencyKey'),
      attachment,
    }));
}

export async function nativeSupportReply(request: Request, actor: SessionUser, conversationId: number) {
  // Authorize before processing or staging private upload bytes.
  await getSupportConversation(actor, conversationId);
  return submitSupportAttachment(request, ['message', 'idempotencyKey', 'attachment'],
    (form, attachment) => postSupportMessage(actor, conversationId, {
      message: form.get('message'),
      idempotencyKey: form.get('idempotencyKey'),
      attachment,
    }));
}
