import type { ShowroomFacts } from "@africmade/contracts";

export function showroomBadges(isDemo: boolean, status?: ShowroomFacts["producerStatus"]) {
  if (isDemo) return status === "example_verified" ? ["Example business", "Example verification"] : ["Example business"];
  if (status === "verified") return ["Verified producer"];
  return status === "pending" ? ["Verification in progress"] : [];
}

export function showroomBusinessFacts(facts?: ShowroomFacts) {
  const location = facts?.location?.trim();
  const license = facts?.publicLicense?.trim();
  const count = facts?.estimatedVisits30Days;
  const visits = typeof count === "number" && Number.isSafeInteger(count) && count >= 0
    ? count.toLocaleString("en-ET")
    : null;
  return { location, license, visits };
}

export function showroomStoryExcerpt(text: string) {
  const limit = 150;
  return text.length > limit ? text.slice(0, limit).replace(/\s+\S*$/, "") : null;
}
