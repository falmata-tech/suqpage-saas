import type { PublicProducerStatus, ShowroomFacts } from '@africmade/contracts';
import type { ShopPageContent } from './owner-page-domain';
import { hasExampleVerification, publicProducerStatus } from './producer-verification';
import { readVerifiedProducerChecks } from './producer-verification-postgres';
import { runtimeGet } from './runtime-sql';
import { estimatedShowroomVisits } from './showroom-network-visits';
import type { Business } from './types';

export async function readShowroomFacts(business: Business, profile: ShopPageContent): Promise<ShowroomFacts> {
  const isDemo = Boolean(business.is_demo);
  const exampleVerification = hasExampleVerification(business.handle, isDemo);
  const showEstimate = profile.showEstimatedVisits ?? exampleVerification;
  const [place, verified, estimate] = await Promise.all([
    runtimeGet<{ city: string; region: string }>(`
      SELECT city, region FROM business_discovery_profiles
      WHERE business_id = ? AND approved_at > 0 AND is_excluded = 0
    `, [business.id]),
    isDemo ? null : readVerifiedProducerChecks(business.id),
    showEstimate ? estimatedShowroomVisits(business.id) : undefined,
  ]);
  const location = [...new Set([place?.city?.trim(), place?.region?.trim()].filter(Boolean))].join(', ');
  const status = (confirmed: boolean | undefined, example: boolean): PublicProducerStatus =>
    isDemo ? (exampleVerification && example ? 'example_verified' : 'example') : confirmed ? 'verified' : 'pending';
  const verification = {
    location: status(verified?.location, true),
    businessLicense: status(verified?.businessLicense, business.handle === 'selam-weave'),
    ownerIdentity: status(verified?.ownerIdentity, business.handle === 'selam-weave'),
  };
  return {
    producerStatus: publicProducerStatus({
      isDemo,
      producerVerified: Object.values(verification).every(value => value === 'verified'),
      exampleVerification,
    }),
    verification,
    ...(location ? { location } : {}),
    ...(profile.productionCapacity ? { productionCapacity: profile.productionCapacity } : {}),
    ...(estimate === undefined ? {} : { estimatedVisits30Days: estimate }),
  };
}
