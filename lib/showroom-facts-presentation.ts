import type { ShowroomFacts } from "@africmade/contracts";

export function showroomBusinessFacts(facts?: ShowroomFacts) {
  const location = facts?.location?.trim();
  const count = facts?.estimatedVisits30Days;
  const visits = typeof count === "number" && Number.isSafeInteger(count) && count >= 0
    ? count.toLocaleString("en-ET")
    : null;
  return { location, visits };
}

const verificationLabels = {
  location: 'Business location', businessLicense: 'Business license', ownerIdentity: 'Owner identity',
} as const;

export function showroomVerificationRows(facts: ShowroomFacts | undefined, isDemo: boolean) {
  const statuses = facts?.verification;
  return (Object.keys(verificationLabels) as (keyof typeof verificationLabels)[]).map(key => {
    const status = statuses?.[key] ?? (isDemo ? 'example' : 'pending');
    return {
      key,
      label: verificationLabels[key],
      confirmed: status === 'verified',
      sample: status === 'example_verified',
      statusLabel: { verified: 'Verified', example_verified: 'Example verification', pending: 'Verification in progress', example: 'Not verified' }[status],
    };
  });
}

export function showroomStoryExcerpt(text: string) {
  const limit = 150;
  return text.length > limit ? text.slice(0, limit).replace(/\s+\S*$/, "") : null;
}
