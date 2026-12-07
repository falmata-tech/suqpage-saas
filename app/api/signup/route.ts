import { NextResponse } from "next/server";
import { authDriver } from "@/lib/config";
import { consumeSignupAdmission } from "@/lib/signup-admission";
import { assertSameOrigin, audit, hashPrivateValue, requestIpFromHeaders } from "@/lib/security";
import { createPublicClientWorkspace, SignupError } from "@/lib/signup";
import { currentSupabaseProviderIdentity, finalizeSupabaseIdentity } from "@/lib/supabase-auth";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 24 * 1024;

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    if (authDriver() !== "supabase") return NextResponse.json({ error: "Account setup is temporarily unavailable." }, { status: 503, headers });
    const identity = await currentSupabaseProviderIdentity();
    if (!identity) return NextResponse.json({ error: "Sign in before setting up your business." }, { status: 401, headers });
    return NextResponse.json(identity.userId ? { destination: "/dashboard" } : { setupRequired: true }, { headers });
  } catch {
    return NextResponse.json({ error: "Account setup is temporarily unavailable." }, { status: 503, headers });
  }
}

async function readBody(request: Request) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) throw new SignupError("The signup request is too large.", 413, "body_too_large");
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) throw new SignupError("The signup request is too large.", 413, "body_too_large");
  try { return JSON.parse(raw) as Record<string, unknown>; }
  catch { throw new SignupError("The signup request is invalid."); }
}

export async function POST(request: Request) {
  const ipHash = hashPrivateValue(requestIpFromHeaders(request.headers));
  try {
    try { assertSameOrigin(request); }
    catch { throw new SignupError("Invalid request origin.", 403, "origin"); }
    if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
      throw new SignupError("Signup accepts contact details only, not files.", 415, "content_type");
    }
    if (authDriver() !== "supabase") throw new SignupError("Account setup is temporarily unavailable.", 503, "identity_provider");
    const identity = await currentSupabaseProviderIdentity();
    if (!identity) throw new SignupError("Sign in before setting up your business.", 401, "authentication_required");
    if (identity.userId) return NextResponse.json({ destination: "/dashboard" }, { headers: { "Cache-Control": "no-store" } });
    const body = await readBody(request);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new SignupError("The signup request is invalid.");
    const forbidden = ["email", "providerUserId", "userId", "businessId", "role", "accessRole", "status", "published", "password", "confirmPassword"];
    if (forbidden.some((key) => Object.prototype.hasOwnProperty.call(body, key))) throw new SignupError("The business setup form is out of date. Refresh and try again.");
    const admission = await consumeSignupAdmission(identity.email, requestIpFromHeaders(request.headers));
    if (!admission.allowed) throw new SignupError("Too many signup attempts. Try again later.", 429, "rate_limited");
    const created = await createPublicClientWorkspace(body, { providerUserId: identity.providerUserId, email: identity.email });
    await finalizeSupabaseIdentity(identity.providerUserId, created.userId).catch(() => undefined);
    await audit("client.self_signup_created", { userId: created.userId, businessId: created.businessId, detail: { outcome: "private_profile_created" }, ipHash });
    return NextResponse.json({ destination: "/dashboard/page-editor?view=preview" }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const known = error instanceof SignupError ? error : new SignupError("Your private workspace could not be created.", 500, "unexpected");
    await audit("client.self_signup_failed", { detail: { code: known.code }, ipHash });
    return NextResponse.json({ error: known.message, code: known.code }, { status: known.status, headers: { "Cache-Control": "no-store", ...(known.status === 429 ? { "Retry-After": "3600" } : {}) } });
  }
}
