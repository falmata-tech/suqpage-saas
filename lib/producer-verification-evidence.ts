import { createHash } from 'node:crypto';
import { prepareUploadedImage } from './media';
import { boundedBody, MobileError } from './mobile/http';
import { parseProducerVerificationCheck, producerInteger, ProducerVerificationError } from './producer-verification';

export const MAX_PRODUCER_EVIDENCE_BYTES = 1024 * 1024;

export async function readProducerEvidenceUpload(request: Request) {
  const contentType = request.headers.get('content-type');
  if (!contentType?.startsWith('multipart/form-data;')) {
    throw new ProducerVerificationError('Choose a photo to submit privately.',415);
  }
  const supported = ['version','check','document'];
  let form: FormData;
  try {
    const buffer = await boundedBody(request, MAX_PRODUCER_EVIDENCE_BYTES + 16 * 1024);
    form = await new Response(buffer, {headers:{'Content-Type':contentType}}).formData();
  } catch (error) {
    if (error instanceof MobileError && error.status === 413) throw new ProducerVerificationError('Evidence photos must be 1 MB or smaller.',413);
    throw new ProducerVerificationError('Choose a photo to submit privately.');
  }
  if ([...form.keys()].some(key=>!supported.includes(key)) || supported.some(key=>form.getAll(key).length !== 1)) {
    throw new ProducerVerificationError('Check the verification details.');
  }
  return {version:producerInteger(form.get('version'),0),check:parseProducerVerificationCheck(form.get('check')),document:form.get('document')};
}

export async function prepareProducerEvidence(document: FormDataEntryValue | null) {
  if (!(document instanceof File) || !document.size) throw new ProducerVerificationError('Choose a photo to submit privately.');
  if (document.size > MAX_PRODUCER_EVIDENCE_BYTES) throw new ProducerVerificationError('Evidence photos must be 1 MB or smaller.',413);
  let prepared;
  try { prepared = await prepareUploadedImage(Buffer.from(await document.arrayBuffer()),document.type); }
  catch { throw new ProducerVerificationError('Use a valid JPEG, PNG, or WebP evidence photo.'); }
  if (prepared.buffer.length > MAX_PRODUCER_EVIDENCE_BYTES) throw new ProducerVerificationError('Evidence photos must be 1 MB or smaller.',413);
  return {photo:prepared.buffer,mimeType:prepared.mime,digest:createHash('sha256').update(prepared.buffer).digest('hex')};
}
