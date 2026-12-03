import type { OwnerProducerVerification, ProducerCaseStatus, ProducerCheckReviews, ProducerVerificationCheck, ProducerVerificationChecks } from '@africmade/contracts';
import type { SessionUser } from './types';

export const producerReviewActions = ['claim','assign','request_changes','recommend','approve','revoke','recommend_check','request_check_changes','approve_check','revoke_check'] as const;
export type ProducerReviewAction = typeof producerReviewActions[number];
export const producerVerificationChecks = ['location','businessLicense','ownerIdentity'] as const;
export const producerCheckActions = ['recommend_check','request_check_changes','approve_check','revoke_check'] as const;
export type ProducerCheckAction = typeof producerCheckActions[number];
export function isProducerCheckAction(action: ProducerReviewAction): action is ProducerCheckAction {
  return producerCheckActions.some(value => value === action);
}

export function parseProducerVerificationCheck(value: unknown): ProducerVerificationCheck {
  if (typeof value !== 'string' || !producerVerificationChecks.some(check => check === value)) {
    throw new ProducerVerificationError('Choose a verification check.');
  }
  return value as ProducerVerificationCheck;
}

export function emptyProducerVerificationChecks(): ProducerVerificationChecks {
  return {location:false,businessLicense:false,ownerIdentity:false};
}

export function emptyProducerCheckReviews(): ProducerCheckReviews {
  return {
    location:{status:'not_started',hasEvidence:false,ownerNote:''},
    businessLicense:{status:'not_started',hasEvidence:false,ownerNote:''},
    ownerIdentity:{status:'not_started',hasEvidence:false,ownerNote:''},
  };
}

export const activeProducerCases = ['submitted','in_review','recommended'] as const;

export class ProducerVerificationError extends Error {
  readonly code = 'producer_verification';
  constructor(message: string, readonly status = 400) { super(message); }
}

export function canReviewProducers(actor: SessionUser) {
  return actor.access_role === 'platform_admin' || actor.access_role === 'operations_manager' ||
    (actor.access_role === 'team_member' && ['support','all'].includes(actor.staff_queue_scope ?? ''));
}

export function producerInteger(raw: unknown, minimum = 1) {
  const value = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d{1,16}$/.test(raw) ? Number(raw) : NaN;
  if (!Number.isSafeInteger(value) || value < minimum) throw new ProducerVerificationError('Check the verification details.');
  return value;
}

function boundedText(raw: unknown, min: number, max: number, message: string) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (value.length < min || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value)) {
    throw new ProducerVerificationError(message);
  }
  return value;
}

function evidenceLink(raw: unknown, optional = false) {
  const message = 'Enter a public HTTPS evidence link.';
  const value = boundedText(raw, optional ? 0 : 9, 500, message);
  if (!value && optional) return '';
  let url: URL;
  try { url = new URL(value); } catch { throw new ProducerVerificationError(message); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !/\.[a-z][a-z\d-]*$/i.test(url.hostname) ||
      /\.(local|localhost|internal|invalid|test|onion|example)$/i.test(url.hostname) ||
      [...url.searchParams.keys()].some(key => /^(access_token|auth|credential|key|password|secret|signature|token|x-amz-)/i.test(key))) {
    throw new ProducerVerificationError(message);
  }
  if (url.href.length > 500) throw new ProducerVerificationError(message);
  return url.href;
}

export function producerSubmission(input: {version?: unknown; description?: unknown; evidenceUrl?: unknown; additionalUrl?: unknown}) {
  const evidenceUrl = evidenceLink(input.evidenceUrl), additionalUrl = evidenceLink(input.additionalUrl, true);
  if (evidenceUrl === additionalUrl) throw new ProducerVerificationError('Provide two different evidence links.');
  return { version: producerInteger(input.version, 0), evidenceUrl, additionalUrl,
    description: boundedText(input.description, 20, 1500, 'Describe what you produce in 20 to 1,500 characters.') };
}

export function producerReviewCommand(input: {businessId?: unknown; version?: unknown; action?: unknown; note?: unknown; assignedUserId?: unknown; check?: unknown}) {
  if (typeof input.action !== 'string' || !producerReviewActions.includes(input.action as ProducerReviewAction)) {
    throw new ProducerVerificationError('Choose a verification action.');
  }
  const action = input.action as ProducerReviewAction;
  const decision = ['request_changes','approve','revoke','request_check_changes','approve_check','revoke_check'].includes(action);
  return { action, check: isProducerCheckAction(action) ? parseProducerVerificationCheck(input.check) : null, businessId: producerInteger(input.businessId), version: producerInteger(input.version),
    note: decision ? boundedText(input.note, 5, 1000, 'Enter a decision reason between 5 and 1,000 characters.') : '',
    assignedUserId: action === 'assign' ? producerInteger(input.assignedUserId) : null };
}

export function producerCanSubmit(status: OwnerProducerVerification['status']) {
  return status === 'not_started' || status === 'needs_changes' || status === 'revoked' || status === 'name_changed';
}

export function producerStatusLabel(status: ProducerCaseStatus | OwnerProducerVerification['status']) {
  switch (status) {
    case 'not_started': return 'Verification in progress';
    case 'submitted': return 'Submitted for review';
    case 'in_review': return 'In review';
    case 'recommended': return 'Waiting for administrator approval';
    case 'needs_changes': return 'Changes requested';
    case 'verified': return 'Verified producer';
    case 'revoked': return 'Verification revoked';
    case 'name_changed': return 'Your new business name needs review';
  }
}

type ProducerBadgeInput = {
  isDemo?: boolean;
  producerVerified?: boolean;
  exampleVerification?: boolean;
};

const VERIFICATION_EXAMPLES = new Set(['selam-weave', 'blue-nile-apiary']);

export function hasExampleVerification(handle: string, isDemo?: boolean) {
  return Boolean(isDemo && VERIFICATION_EXAMPLES.has(handle));
}

export function publicProducerStatus(showroom: ProducerBadgeInput) {
  if (showroom.isDemo) return showroom.exampleVerification ? 'example_verified' : 'example';
  return showroom.producerVerified ? 'verified' : 'pending';
}

export function hasProducerMapBadge(showroom: ProducerBadgeInput) {
  const status = publicProducerStatus(showroom);
  return status === 'verified' || status === 'example_verified';
}

export function producerMapLabel(showroom: ProducerBadgeInput) {
  const status = publicProducerStatus(showroom);
  return { example: 'Demo listing', example_verified: 'Example verification',
    verified: 'Verified producer', pending: 'Verification in progress' }[status];
}
