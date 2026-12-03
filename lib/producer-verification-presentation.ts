export const privateProducerChecks = [
  { key: 'location', label: 'Business location', evidenceLabel: 'Location evidence' },
  { key: 'businessLicense', label: 'Business license', evidenceLabel: 'Business license document' },
  { key: 'ownerIdentity', label: 'Owner identity', evidenceLabel: 'National ID document' },
] as const;

export function privateProducerCheckLabel(status: string) {
  switch (status) {
    case 'submitted': return 'Submitted for review';
    case 'recommended': return 'Waiting for administrator approval';
    case 'changes_requested': return 'Changes requested';
    case 'verified': return 'Verified';
    case 'revoked': return 'Verification revoked';
    default: return 'Not verified';
  }
}

export function acceptsPrivateProducerEvidence(status: string) {
  return status === 'not_started' || status === 'changes_requested' || status === 'revoked' || status === 'verified';
}

export const privateProducerImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const privateProducerMaxFileSize = 1024 * 1024;
export const privateProducerFileGuidance = 'Choose a JPEG, PNG or WebP image up to 1 MB.';
