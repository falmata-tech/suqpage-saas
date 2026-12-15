import {hasPracticeInquiry} from '../workspace-examples';
import {isRetiredMobileTransport} from '../retired-transport';
import {currentBusinessAuthority} from "../staff-business-authority";
import {readPublicShopRevision} from '../public-shop-revision';
import {runtimePublicShowroom} from '../public-showroom-runtime';
import type {TrackingHttpPorts} from '../tracking-http';
import {isCountryCode} from '../countries';
import type {TransportPlanHttpPorts} from '../transport-plan-http';
import {validMarketLocationParams,validMarketFilterParams,readMarketOfferingFilterInput,MARKET_OFFERING_FILTER_KEYS} from '../market-search';
import {resolveProductVideoUrl} from '../tiktok-short-link';
import {CatalogSafetyError,excludedBusinessIds} from '../catalog-safety';
import {submitListingReport} from '../listing-reports';
import {listingReportPort} from '../listing-reports-postgres';
import {ProducerVerificationError} from '../producer-verification';
import {readProducerEvidenceUpload} from '../producer-verification-evidence';
import {readOwnerProducerVerification,submitProducerCheck,submitProducerVerification,withProducerMapStatus} from '../producer-verification-postgres';
import { reviewMode, reviewPassword } from '../reviewer-access-http';
import { mobileOwnerEmailChange } from './owner-email';
import { ReviewerAccessError } from '../reviewer-access';
import { saveNativeBusiness } from "./business";
import { nativeSupportAttachment, nativeSupportCreate, nativeSupportReply } from "./support-attachments";
import { revalidatePath } from "next/cache";
import {
  MobileError,
  mobileParse,
  nativeIdentity,
  nativeOwner,
  jsonBody,
  numericId,
  type NativeIdentityPort,
} from "./http";
import { marketDto, mapShopDto, publicShopDto } from "./projections";
import { MOBILE_SHOWROOM_MEDIA_TYPE } from '@africmade/contracts';
import { ownerHome, allowFields, saveNativeProduct } from "./owner";
import {
  getMarketplaceDiscoveryView,
  getFeaturedShowroomsView,
  getSponsoredShowrooms,
} from "../discovery";
import { featuredProgramTimeLabel } from "../featured-program";
import { publicLiveLink } from "../public-live-link";
import {
  pagePublicationPort,
} from "../owner-page-publication-runtime";
import { findPlaceSuggestions } from "../place-catalog";
import { BUSINESS_CATEGORY_OPTIONS } from "../business-categories";
import { parseBusinessHandle } from "../business-handle";
import { parseAccountPhone, parseAccountName, saveAccountProfile } from "../account-contacts";
import { getHandleAvailability } from "../handle-availability";
import { InquiryError } from "../inquiries";
import {handlePublicInquiry,publicInquiryHttpPort,type PublicInquiryHttpPort} from "../inquiry-http";
import { hashPrivateValue, requestIpFromHeaders } from "../security";
import { consumeRuntimeRateLimit } from "../rate-limit-runtime";
import { createPublicClientWorkspace, SignupError } from "../signup";
import { consumeSignupAdmission } from "../signup-admission";
import {
  readOwnerBusiness,
  saveOwnerBusiness,
} from "../owner-business-runtime";
import {
  readHandleSettings,
  changeBusinessHandle,
} from "../business-handle-runtime";
import { saveOwnerPageAndPublication } from "../owner-page-save-runtime";
import { changePagePublication } from "../owner-page-publication";
import { ownerPagePort } from "../owner-page-runtime";
import { OwnerPageError } from "../owner-page-domain";
import { ProductUpkeepError } from "../product-upkeep-domain";
import { accountContactPort } from "../account-contact-runtime";
import { saveAccountPhone } from "../account-contacts";
import { listInquiriesPage } from "../scalable-queries";
import {updateInquiryStatus,markInquiryRead} from "../inquiry-status-runtime";
import { createVideoRequest } from "../support-video-requests";
import {scheduleAttentionDelivery} from '../attention-after';
import {AttentionError,userAttentionFeed,readUserAttention,readAllUserAttention,userAttentionPreferences,subscribeUserAttention,revokeUserAttention,userAttentionDeviceEnabled,pushCapabilities} from '../attention-postgres';
import {
  listSupportConversations,
  getSupportConversation,
  postSupportMessage,
  createSupportConversation,
  closeSupportConversation,
  reopenSupportConversation,
  SupportError,
  acknowledgeSupportRead,
} from "../support";
import {
  readCoverUpload,
  uploadOwnerPageImage,
  readOwnerPageImage,
} from "../owner-page-media";
import { readTenantProductImage } from "../tenant-product-media";
import { getMediaObjectStore } from "../media-storage";
function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export function nativeCors(origin: string | null) {
  const configuredPort = process.env.SUQPAGE_LOCAL_EXPO_PORT ?? "8082";
  return (
    process.env.NODE_ENV !== "production" &&
    !!origin &&
    (configuredPort === "8082" || configuredPort === "8083") &&
    (origin === `http://localhost:${configuredPort}` ||
      origin === `http://127.0.0.1:${configuredPort}`)
  );
}
async function dispatch(
  request: Request,
  path: string[],
  identityPort?: NativeIdentityPort,
  marketPort:typeof getMarketplaceDiscoveryView=getMarketplaceDiscoveryView,
) {
  const method = request.method,
    url = new URL(request.url),
    key = path.join("/"),
    q = url.searchParams;
  const showroomPresentation = request.headers.get('Accept') === MOBILE_SHOWROOM_MEDIA_TYPE;
  const ip = hashPrivateValue(requestIpFromHeaders(request.headers));
  // Setup has its own bounded pre-auth guard. Verified principal/domain
  // admission below remains shared with web; ordinary writes keep their limit.
  const setup = key === "signup" && method === "POST";
  const rate = await consumeRuntimeRateLimit(
    `mobile:${setup ? "setup" : method === "GET" ? "read" : "write"}:${ip}`,
    setup ? 250 : method === "GET" ? 240 : 50,
    60000,
  );
  if (!rate.allowed)
    throw new MobileError(
      "Please wait a moment and try again.",
      429,
      "rate_limited",
    );
  if (method === "GET" && key === "market") {
    if ((q.get("q") || "").length > 120 || url.search.length > 2500)
      throw new MobileError("Search is too long.");
    if(!validMarketFilterParams(q)||q.has('scope')&&(!['businesses','products'].includes(q.get('scope')||'')||!validMarketLocationParams(q)))throw new MobileError('Check your search filters.');
    if(!q.has('scope')&&MARKET_OFFERING_FILTER_KEYS.some(key=>q.has(key)))throw new MobileError('Check your search filters.');
    const market = await marketPort({
        ...readMarketOfferingFilterInput(q),
        scope:q.get("scope")==="businesses"?"businesses":q.get("scope")==="products"?"products":undefined,
        country:q.getAll("country"),city:q.getAll("city"),offeringType:q.get("offeringType")||"",
        madeToOrder:q.get('madeToOrder')??undefined,
        industry: q.getAll("category"),subcategory:q.get("subcategory")||undefined,
        q: q.get("q") || "",
        place: q.getAll("place"),
        page: q.get("page") || "1",
        type: "products", // Businesses are discovered on the map, not in result pages.
        excludedBusinessIds:excludedBusinessIds(q.get('exclude')),
        hideExamples:q.get('examples')==='0',
    });
    return marketDto(await withProducerMapStatus(market), showroomPresentation);
  }
  if (method === 'POST' && key === 'auth/mode') {
    const body = await jsonBody(request);
    allowFields(body, ['email']);
    return {mode: await reviewMode(request, body.email)};
  }
  if (method === 'POST' && key === 'auth/review') {
    const session = await reviewPassword(request, await jsonBody(request));
    return {access_token:session.accessToken, refresh_token:session.refreshToken};
  }
  if (method === "GET" && key === "featured") {
    const hideExamples=q.get('examples')==='0';
    const v = await getFeaturedShowroomsView({
      featuredDay: q.get("day") || undefined,
      excludedBusinessIds:excludedBusinessIds(q.get('exclude')),
      hideExamples,
    });
    return {
      title: v.featured.title,
      tiktokUrl: publicLiveLink(process.env.NEXT_PUBLIC_SUQPAGE_TIKTOK_URL, "tiktok"),
      youtubeUrl: publicLiveLink(process.env.NEXT_PUBLIC_SUQPAGE_YOUTUBE_URL, "youtube"),
      broadcastLabel:
        featuredProgramTimeLabel(
          v.featured.programPolicy.startMinute,
          v.featured.programPolicy.endMinute,
        ) + " EAT",
      sponsors: (await getSponsoredShowrooms({excludedBusinessIds:excludedBusinessIds(q.get('exclude')),hideExamples})).map((s) => ({
        id: s.id,
        isDemo:s.isDemo,
        name: s.name,
        details: s.details,
        imagePath: s.imagePath,
        href: s.href,
      })),
      date: v.featured.dateLabel,
      slots: v.featured.booths.map((b) => ({
        slot: b.slot,
        revealed: b.revealed,
        shop: b.showroom ? mapShopDto(b.showroom) : null,
      })),
      schedule: v.featured.schedule,
      policy: v.featured.programPolicy,
      nowBusinessId: v.featuredNowBusinessId,
    };
  }
  if(method==='GET'&&path[0]==='shops'&&path.length===3&&path[2]==='revision'){
    const revision=await readPublicShopRevision(path[1]);
    if(!revision)throw new MobileError('Business not found.',404);
    return {revision};
  }
  if(method==='GET'&&path[0]==='shops'&&path[1]==='by-id'&&path.length===3){
    if(!/^[1-9]\d{0,14}$/.test(path[2]))throw new MobileError('Business not found.',404);
    const {runtimeBusinessById}=await import('../catalog-runtime');
    const entry=await runtimeBusinessById(Number(path[2]));
    const snapshot=entry?.status==='active'&&await runtimePublicShowroom(entry.handle);
    if(!snapshot||snapshot.catalog.business.id!==Number(path[2]))throw new MobileError('Business not found.',404);
    return publicShopDto(snapshot, showroomPresentation);
  }
  if (method === "GET" && path[0] === "shops" && path.length === 2) {
    if (!/^@?[a-z0-9-]{3,80}$/.test(path[1]))
      throw new MobileError("Business not found.", 404);
    const snapshot=await runtimePublicShowroom(path[1].replace(/^@/, ""));
    if (!snapshot)
      throw new MobileError("Business not found.", 404);
    return publicShopDto(snapshot, showroomPresentation);
  }
  if (method === "GET" && key === "places") {
    const query = q.get("q") || "";
    if (query.length > 80) throw new MobileError("Use a shorter place name.");
    const country=q.get("country")||"ET";
    if(!isCountryCode(country))throw new MobileError("Choose a country.");
    return { places: findPlaceSuggestions(query,country) };
  }
  if (method === "GET" && key === "categories")
    return { categories: BUSINESS_CATEGORY_OPTIONS.filter(option=>option.key!=="other-manufacturing").map(({key,label})=>({key,label})) };
  if (method === "GET" && key === "handles")
    return getHandleAvailability(
      mobileParse(() => parseBusinessHandle(q.get("handle"))),
    );
  if(method==='POST'&&key==='reports')return submitListingReport(listingReportPort,await jsonBody(request),ip);
  if (key === "session" && method === "GET") {
    const { identity, user } = await nativeIdentity(request, identityPort);
    if (user && user.access_role !== "client")
      throw new MobileError(
        "Staff management is available on the website.",
        403,
        "owner_only",
      );
    return { email: identity.email, setupRequired: !user };
  }
  if (key === "signup" && method === "POST") {
    const { identity, user } = await nativeIdentity(request, identityPort);
    if (user) throw new MobileError("This account is already set up.", 409);
    const b = await jsonBody(request);
    allowFields(b, [
      "name",
      "phone",
      "businessName",
      "businessCategory",
      "placeId",
      "countryCode",
      "latitude",
      "longitude",
      "accentColor",
      "handle",
      "consent",
      "idempotencyKey",
    ]);
    const limit = await consumeSignupAdmission(identity.email, requestIpFromHeaders(request.headers));
    if (!limit.allowed) throw new MobileError("Please try again later.", 429);
    return createPublicClientWorkspace(b, {
      providerUserId: identity.id,
      email: identity.email,
    });
  }
  if (path[0] !== "owner") throw new MobileError("Not found.", 404);
  if (path[1] === 'email-change') return mobileOwnerEmailChange(request, path, identityPort);
  const actor = await nativeOwner(request, identityPort),
    bid = actor.business_id,
    route = path.slice(1).join("/");
  if (method === "GET" && route === "home") return ownerHome(actor);
  if (method === 'POST' && route === 'producer-verification/evidence') {
    const limit = await consumeRuntimeRateLimit(`producer-check-upload:${actor.id}`,12,60*60*1000);
    if (!limit.allowed) throw new MobileError('Please wait a moment and try again.',429,'rate_limited');
    return submitProducerCheck(actor,await readProducerEvidenceUpload(request));
  }
  if (route === 'producer-verification') {
    if (method === 'GET') return readOwnerProducerVerification(actor);
    if (method === 'POST') {
      const body = await jsonBody(request);
      allowFields(body,['version','description','evidenceUrl','additionalUrl']);
      return submitProducerVerification(actor,body);
    }
  }
  if (method === "GET" && route === "business")
    return readOwnerBusiness(actor, bid);
  if (method === "GET" && route === "handle")
    return readHandleSettings(actor, bid);
  if (method === "GET" && route === "inquiries") {
    if(!await currentBusinessAuthority(actor,bid))throw new MobileError("Inquiry access required.",403);
    const p = await listInquiriesPage(bid, {
      page: q.get("page"),
      status: q.get("status"),
      q: q.get("q"),
      inquiryId:q.get('inquiry'),
      hideExamples:q.get('examples')==='0',
    });
    return {
      practiceInquiry:q.get('examples')!=='0'&&!q.get('inquiry')&&!q.get('q')&&!q.get('status')&&p.totalItems===0&&await hasPracticeInquiry(bid),
      items: p.items.map((i) => ({
        id: i.id,
        isExample:i.is_example||undefined,
        customerName: i.customer_name,
        contact: i.contact,
        contactMethod: i.contact_method,
        note: i.note,
        status: i.status,
        createdAt: i.created_at,
        readAt: i.read_at,
        items: i.items.map((p) => ({
          name: p.product_name_snapshot,
          quantity: p.quantity_intent || String(p.quantity || ""),
          options: JSON.parse(p.options_json || "{}"),
        })),
      })),
      page: p.page,
      pages: p.totalPages,
      total: p.totalItems,
    };
  }
  if(method==='GET' && route==='attention')return {...await userAttentionFeed(actor),push:pushCapabilities()};
  if (method === "GET" && route === "support") {
    const p = await listSupportConversations(actor, {
      page: q.get("page"),
      status: q.get("status"),
      hideExamples:q.get('examples')==='0',
    });
    return {
      items: p.items.map((c) => ({
        id: c.id,
        isExample:c.isExample,
        subject: c.subject,
        status: c.status,
        publicRef: c.publicRef,
        lastMessageAt: c.lastMessageAt,
        unread: c.unread,
        resolvedAt:c.resolvedAt,
        agentJoined:c.agentJoined,
        replyState:c.replyState??null,
        staffReplyDueAt:c.staffReplyDueAt??null,
        idleWarningAt:c.idleWarningAt??null,
        idleEndsAt:c.idleEndsAt??null,
        idleEndedAt:c.idleEndedAt??null,
      })),
      page: p.page,
      pages: p.totalPages,
      total: p.totalItems,
    };
  }
  if (method === "GET" && path[1] === "support" && path.length === 3) {
    const c = await getSupportConversation(actor, numericId(path[2]),q.get('examples')==='0');
    return {
      conversation: {
        id: c.conversation.id,
        isExample:c.conversation.isExample,
        category:c.conversation.assistanceCategory,
        assistanceCategory:c.conversation.assistanceCategory,
        resolvedAt:c.conversation.resolvedAt,
        subject: c.conversation.subject,
        status: c.conversation.status,
        agentJoined: c.conversation.agentJoined,
        replyState:c.conversation.replyState??null,
        staffReplyDueAt:c.conversation.staffReplyDueAt??null,
        assignedUserName: c.conversation.assignedUserName,
        publicRef: c.conversation.publicRef,
        idleWarningAt:c.conversation.idleWarningAt??null,
        idleEndsAt:c.conversation.idleEndsAt??null,
        idleEndedAt:c.conversation.idleEndedAt??null,
      },
      messages: c.messages.map((m) => ({
        id: m.id,
        isExample:m.isExample,
        body: m.body,
        createdAt: m.createdAt,
        senderName: m.senderName,
        attachment: m.attachment,
        sender: m.senderRole === 'client' ? 'owner' : 'staff',
        read: m.read,
      })),
    };
  }
  if (path[1] === "support" && path[3] === "attachments") {
    if(method === "GET" && path.length === 5) return nativeSupportAttachment(actor,numericId(path[2]),numericId(path[4]));
    if(method === "POST" && path.length === 4) return nativeSupportReply(request,actor,numericId(path[2]));
    throw new MobileError("Method not allowed.",405);
  }
  if (method === "GET" && route === "media") {
    const ref = q.get("ref") || "";
    const image = ref.startsWith("/api/page-drafts/")
      ? await readOwnerPageImage(
          ownerPagePort,
          getMediaObjectStore(),
          actor,
          bid,
          ref,
        )
      : /^\/media\/product-private-[0-9]+-[a-f0-9-]+\.(jpg|png|webp)$/.test(ref)
        ? await readTenantProductImage(ref.slice("/media/".length), actor)
        : null;
    if (!image) throw new MobileError("Image not found.", 404);
    return new Response(new Uint8Array(image.bytes), {
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (method !== "POST") throw new MobileError("Method not allowed.", 405);
  if(route==='video-link'){
    const body=await jsonBody(request);allowFields(body,['url']);
    try{return {ref:await resolveProductVideoUrl(body.url)};}catch{throw new MobileError('Use a supported video link.',400);}
  }
  if (route === "cover") {
    const file = await readCoverUpload(request);
    return {
      ref: await uploadOwnerPageImage(
        ownerPagePort,
        getMediaObjectStore(),
        actor,
        bid,
        {
          bytes: Buffer.from(await file.arrayBuffer()),
          claimedType: file.type,
        },
      ),
    };
  }
  if (path[1] === "products" && path.length <= 3)
    return saveNativeProduct(
      request,
      actor,
      path[2] ? numericId(path[2]) : null,
    );
  if(route === "business" && request.headers.get("content-type")?.startsWith("multipart/form-data;")) return saveNativeBusiness(request,actor);
  if (route === "support" && request.headers.get("content-type")?.startsWith("multipart/form-data;"))
    return nativeSupportCreate(request, actor);
  const b = await jsonBody(request);
  if (route === "business") return saveOwnerBusiness(actor, bid, b);
  if (route === "handle") {
    allowFields(b, ["handle", "expectedVersion"]);
    const handle = mobileParse(() => parseBusinessHandle(b.handle));
    const current = await readHandleSettings(actor, bid);
    if (handle !== current.handle && current.nextChangeAt > Date.now())
      throw new MobileError(
        "You can change your handle once every 30 days. Contact support for help.",
      );
    if (Number(b.expectedVersion) !== current.contentVersion)
      throw new MobileError(
        "Business details changed. Reload before saving.",
        409,
      );
    if (
      handle !== current.handle &&
      !(await getHandleAvailability(handle)).available
    )
      throw new MobileError("This handle is already taken. Choose another.");
    return changeBusinessHandle(actor, bid, {
      handle,
      expectedVersion: b.expectedVersion,
    });
  }
  if (route === "page") {
    if (b.action === "assistance") {
      throw new MobileError("This page action is no longer available.", 410);
    }
    allowFields(b, ["action", "version", "content"]);
    if (b.action !== "start" && b.action !== "save")
      throw new MobileError("Invalid page action.");
    return saveOwnerPageAndPublication(actor, bid, {
      action: b.action,
      version: b.version,
      content: b.content,
    });
  }
  if (route === "publish") {
    allowFields(b, ["version", "revision"]);
    return changePagePublication(
      ownerPagePort,
      pagePublicationPort,
      actor,
      bid,
      { action: "publish", version: b.version, revision: b.revision },
    );
  }
  if (route === "account") {
    allowFields(b, ["phone", "name"]);
    if (Object.hasOwn(b, 'name')) {
      await saveAccountProfile(accountContactPort, actor, {name: mobileParse(()=>parseAccountName(b.name)), phone: mobileParse(()=>parseAccountPhone(b.phone))});
      return {saved: true};
    }
    await saveAccountPhone(
      accountContactPort,
      actor,
      mobileParse(() => parseAccountPhone(b.phone)),
    );
    return { saved: true };
  }
  if (route === "video") {
    allowFields(b, [
      "target",
      "productId",
      "sourceUrl",
      "note",
      "idempotencyKey",
    ]);
    return createVideoRequest(actor, {
      target: b.target,
      productId: b.productId,
      sourceUrl: b.sourceUrl,
      note: b.note,
      idempotencyKey: b.idempotencyKey,
    });
  }
  if (path[1] === "inquiries" && path.length === 3) {
    allowFields(b, ["status","action"]);
    if(b.action==='read'){if(b.status!==undefined)throw new MobileError('Invalid inquiry update.');return markInquiryRead(actor,{businessId:bid,inquiryId:numericId(path[2])});}
    if(b.action!==undefined)throw new MobileError('Invalid inquiry update.');
    return updateInquiryStatus(actor, {
      businessId: bid,
      inquiryId: numericId(path[2]),
      status: String(b.status),
    });
  }
  if (route === "support") {
    allowFields(b, ["subject", "message", "idempotencyKey"]);
    return createSupportConversation(actor, {
      subject: b.subject,
      message: b.message,
      idempotencyKey: b.idempotencyKey,
    });
  }
  if(route==='attention'){
    allowFields(b,['action','id','soundEnabled','language','device']);
    let deviceEnabled: boolean | undefined;
    if(b.action==='device_status')deviceEnabled=await userAttentionDeviceEnabled(actor,b.device);
    else if(b.action==='read')await readUserAttention(actor,b.id);
    else if(b.action==='read_all')await readAllUserAttention(actor,b.id);
    else if(b.action==='preferences')await userAttentionPreferences(actor,b);
    else if(b.action==='subscribe')await subscribeUserAttention(actor,b.device);
    else if(b.action==='unsubscribe')await revokeUserAttention(actor,b.device);
    else throw new MobileError('Choose an alert action.');
    return {...await userAttentionFeed(actor),deviceEnabled,push:pushCapabilities()};
  }
  if (path[1] === "support" && path.length === 3) {
    allowFields(b, ["action", "message", "idempotencyKey", 'messageId', 'publicRef']);
    const id = numericId(path[2]);
    if (b.action === 'read') return acknowledgeSupportRead(actor, id, { messageId: b.messageId, publicRef: b.publicRef });
    if (b.action === "close") return closeSupportConversation(actor, id);
    if (b.action === "reopen") return reopenSupportConversation(actor, id);
    if (b.action === "message")
      return postSupportMessage(actor, id, {
        message: b.message,
        idempotencyKey: b.idempotencyKey,
      });
    throw new MobileError("Invalid action.");
  }
  throw new MobileError("Not found.", 404);
}
export async function handleMobileRequest(
  request: Request,
  path: string[],
  dependencies?: { identity?: NativeIdentityPort; invalidate?: () => void; market?: typeof getMarketplaceDiscoveryView; transportPlan?:TransportPlanHttpPorts; tracking?:TrackingHttpPorts; inquiry?:PublicInquiryHttpPort },
) {
  let response: Response;
  const planRoute=path.length===1&&path[0]==='transport-plan';
  const trackingRoute=path[0]==='tracking';
  const origin = request.headers.get("origin");
  const cors = nativeCors(origin);
  try {
    if (origin && origin !== new URL(request.url).origin && !cors)
      throw new MobileError("Origin not allowed.", 403);
    if (request.method === "OPTIONS") {
      if (!cors) throw new MobileError("Origin not allowed.", 403);
      response = new Response(null, { status: 204 });
    } else {
      if (isRetiredMobileTransport(path)) {
        const code = ['buying', 'transport'].includes(path[0]) ? 'public_chat_retired' : 'transport_retired';
        throw new MobileError("This service is no longer available.", 410, code);
      }
      const value = request.method==='POST'&&path.length===1&&path[0]==='inquiries'
        ? await handlePublicInquiry(request,hashPrivateValue(requestIpFromHeaders(request.headers)),dependencies?.inquiry||publicInquiryHttpPort)
        : await dispatch(request, path, dependencies?.identity, dependencies?.market);
      response =
        value instanceof Response ? value : json(value ?? { saved: true });
      if(request.method==='POST' && (path[0]==='inquiries'||path[0]==='owner'&&path[1]==='support')){
        try{scheduleAttentionDelivery();}catch{/* Direct adapter tests have no Next request lifecycle; scheduled delivery remains durable. */}
      }
      if (
        request.method === "POST" &&
        path[0] === "owner" &&
        ["page", "publish", "business", "handle", "products"].includes(path[1])
      )
        (dependencies?.invalidate || (() => revalidatePath("/", "layout")))();
    }
  } catch (e) {
    const known =
      e instanceof ReviewerAccessError || e instanceof CatalogSafetyError || e instanceof MobileError ||
      e instanceof OwnerPageError ||
      e instanceof ProductUpkeepError ||
      e instanceof ProducerVerificationError ||
      e instanceof InquiryError ||
      e instanceof SignupError;
    const status = known
      ? e.status
      : e instanceof AttentionError ? e.code==='not_found'?404:e.code==='forbidden'?403:400 : e instanceof SupportError
        ? e.code === "public_chat_retired"
          ? 410
          : e.code === "forbidden"
          ? 403
          : e.code === "not_found"
            ? 404
            : e.code === "rate_limited"
              ? 429
              : 400
        : 500;
    response = json(
      {
        error:
          known || e instanceof SupportError || e instanceof AttentionError
            ? e.message
            : "Could not complete this request. Please try again.",
        code: e instanceof MobileError ? e.code : undefined,
      },
      status,
    );
  }
  if(planRoute||trackingRoute){
    response.headers.set('Cache-Control','private, no-store');
    response.headers.set('Referrer-Policy','no-referrer');response.headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
    if(!response.headers.has('Vary'))response.headers.set('Vary','Authorization');
  }
  if (cors) {
    response.headers.set("Access-Control-Allow-Origin", origin!);
    response.headers.set("Vary", planRoute||trackingRoute?`${response.headers.get('Vary')}, Origin`:"Origin");
    response.headers.set("Access-Control-Allow-Methods", planRoute?"GET, HEAD, OPTIONS":"GET, POST, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      trackingRoute?"Content-Type, Authorization, If-None-Match":planRoute?"Authorization, If-None-Match":"Content-Type, Authorization, X-Suqpage-Buying-Session",
    );
    if(planRoute||trackingRoute)response.headers.set('Access-Control-Expose-Headers','ETag');
  }
  return planRoute&&request.method==='HEAD'?new Response(null,{status:response.status,headers:response.headers}):response;
}
