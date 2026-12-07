import { consumeRuntimeRateLimit } from './rate-limit-runtime';
import { hashPrivateValue } from './security-core';

const HOUR = 60 * 60 * 1000;

/** Identity is verified by the caller, never taken from the submitted form. */
export async function consumeSignupAdmission(email: string, ip: string) {
  const principal = await consumeRuntimeRateLimit(
    `signup:email:${hashPrivateValue(email.trim().toLowerCase())}`, 3, HOUR,
  );
  if (!principal.allowed) return principal;
  return consumeRuntimeRateLimit(`signup:ip:${hashPrivateValue(ip)}`, 250, HOUR);
}
