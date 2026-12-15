import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { SessionUser } from "../lib/types";
import {joinAssignedSupportConversation,postAssignedSupportReply} from './testing/support-join';
const publicSupportRouteSource = fs.readFileSync(path.join(process.cwd(), "app/api/public-support/route.ts"), "utf8");
const publicAttachmentRouteSource = fs.readFileSync(path.join(process.cwd(), "app/api/public-support/attachments/[attachmentId]/route.ts"), "utf8");
const authenticatedAttachmentRouteSource = fs.readFileSync(path.join(process.cwd(), "app/api/support/[conversationId]/attachments/[attachmentId]/route.ts"), "utf8");
const publicSupportUiSource = fs.readFileSync(path.join(process.cwd(), "components/PublicSupportChat.tsx"), "utf8");
assert.doesNotMatch(publicSupportRouteSource, /stageSupportAttachment/, "Public API cannot upload attachments; buying replies and closure are covered by channel tests");
assert.match(publicAttachmentRouteSource, /status: 404/, "Public files remain inaccessible");
assert.doesNotMatch(publicAttachmentRouteSource, /readSupportAttachment/, "Retired file endpoint never reads storage");
assert.ok(authenticatedAttachmentRouteSource.indexOf("await getSupportAttachment") < authenticatedAttachmentRouteSource.indexOf("await readSupportAttachment"), "tenant/staff authorization precedes private storage reads");
assert.doesNotMatch(publicSupportUiSource, /setInterval|Ask for help|public-support-thread/, "Public launcher cannot reopen general guest support; buying chat is a scoped component");
// FE-019 S111 hidden/pending/cadence behavior is exercised through actual React
// transitions in scripts/test-support-thread-refresh.ts, rather than source syntax.
async function main() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "suqpage-support-"));
    process.env.SUQPAGE_MEDIA_ROOT = path.join(root, "media");
    delete process.env.SUQPAGE_TELEGRAM_BOT_TOKEN;
    delete process.env.SUQPAGE_TELEGRAM_SUPPORT_CHAT_ID;
    const { closeDbForTests, getDb } = await import("./testing/postgres-fixture");
    const { claimSupportConversation, closePublicSupportConversation, closeSupportConversation, createPublicSupportConversation, createSupportConversation, getPublicSupportConversation, getPublicSupportAttachment, getSupportConversation, getSupportAttachment, getSupportAgentSummary, listSupportAgentWorkloads, listSupportAgentWorkloadsPage, listSupportConversations, postSupportMessage, postPublicSupportMessage, reassignSupportConversation, reopenSupportConversation, SupportError, updateSupportAgentSetting, } = await import("../lib/support");
    const { readSupportAttachment, stageSupportAttachment } = await import("../lib/support-media");
    const db = await getDb();
    assert.ok(await db.prepare("SELECT 1 FROM schema_migrations WHERE version=36").get(), "migration 36 installs private support attachments");
    const stagedImage = await stageSupportAttachment(new File([fs.readFileSync(path.join(process.cwd(), "public/pwa/favicon-32.png"))], "sample.png", { type: "image/png" }));
    assert.equal(stagedImage?.mimeType, "image/png", "support images are decoded and sanitized before private storage");
    await stagedImage?.discard();
    const businessA = Number((await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('support-a','Support A','composition','active')").run()).insertedId);
    const businessB = Number((await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('support-b','Support B','composition','active')").run()).insertedId);
    const addUser = db.prepare("INSERT INTO users(email,password_hash,name,role,business_id,must_change_password) VALUES(?,?,?,?,?,0)");
    const makeUser = async (email: string, name: string, role: "admin" | "owner", businessId: number | null) => Number((await addUser.run(email, "x", name, role, businessId)).insertedId);
    const clientAId = await makeUser("client-a@example.test", "Client A", "owner", businessA);
    const clientBId = await makeUser("client-b@example.test", "Client B", "owner", businessB);
    const agentOneId = await makeUser("agent-1@example.test", "Agent One", "admin", null);
    const agentTwoId = await makeUser("agent-2@example.test", "Agent Two", "admin", null);
    const operationsId = await makeUser("operations@example.test", "Operations", "admin", null);
    const addRole = db.prepare("INSERT INTO user_access_profiles(user_id,access_role) VALUES(?,?)");
    await addRole.run(clientAId, "client");
    await addRole.run(clientBId, "client");
    await addRole.run(agentOneId, "team_member");
    await addRole.run(agentTwoId, "team_member");
    await addRole.run(operationsId, "operations_manager");
    const user = (id: number, access_role: SessionUser["access_role"], business_id: number | null, name: string): SessionUser => ({
        id, email: `${id}@example.test`, name, role: access_role === "client" ? "owner" : "admin", access_role, business_id, must_change_password: 0,
    });
    const clientA = user(clientAId, "client", businessA, "Client A");
    const clientB = user(clientBId, "client", businessB, "Client B");
    const agentOne = user(agentOneId, "team_member", null, "Agent One");
    const agentTwo = user(agentTwoId, "team_member", null, "Agent Two");
    const operations = user(operationsId, "operations_manager", null, "Operations");
    const { getDashboardAttention } = await import("../lib/dashboard-attention");
    await updateSupportAgentSetting(operations, { userId: agentOneId, enabled: true, maxOpenConversations: 1 });
    await updateSupportAgentSetting(operations, { userId: agentTwoId, enabled: true, maxOpenConversations: 2 });
    const create = (client: SessionUser, index: number) => createSupportConversation(client, {
        subject: `Support subject ${index}`,
        message: `Support message ${index}`,
        idempotencyKey: `support-create-${String(index).padStart(4, "0")}`,
    }, Date.now() + index);
    const archivedId = Number((await db.prepare(`
      INSERT INTO support_conversations(public_ref,participant_kind,business_id,opened_by_user_id,
        assistance_category,subject,status,created_at,updated_at,last_message_at)
      VALUES('SUP-ARCHIVED-01','client',?,?,'shipment_observation','Retained transport','waiting',?,?,?)
    `).run(businessA,clientAId,1,1,1)).insertedId);
    for (const actor of [clientA,agentOne,operations]) {
      await assert.rejects(() => getSupportConversation(actor,archivedId),e=>e instanceof SupportError&&e.code==='not_found');
      await assert.rejects(() => postSupportMessage(actor,archivedId,{
        message:'Archived case must remain read-only.',idempotencyKey:'archived-reply-0001',
      }),e=>e instanceof SupportError&&e.code==='not_found');
    }
    assert.equal((await db.prepare('SELECT status FROM support_conversations WHERE id=?').get(archivedId)).status,'waiting');
    assert.equal(Number((await db.prepare('SELECT count(*) n FROM support_messages WHERE conversation_id=?').get(archivedId)).n),0);
    const first = await create(clientA, 1);
    const second = await create(clientB, 2);
    const third = await create(clientA, 3);
    const fourth = await create(clientB, 4);
    assert.equal((await getDashboardAttention(operations)).supportReplies, 4, "operations sees waiting and client-authored unread support");
    assert.equal((await getDashboardAttention(agentOne)).supportReplies, 2, "an agent sees assigned unread work plus the shared waiting queue");
    assert.equal((await getDashboardAttention(clientA, businessA)).supportReplies, 0, "a client does not see their own opening messages as unread replies");
    assert.equal((await getSupportConversation(operations, first.id)).conversation.assignedUserId, agentOneId);
    assert.equal((await getSupportConversation(operations, second.id)).conversation.assignedUserId, agentTwoId);
    assert.equal((await getSupportConversation(operations, third.id)).conversation.assignedUserId, agentOneId);
    assert.equal((await getSupportConversation(operations, fourth.id)).conversation.assignedUserId, agentTwoId);
    await updateSupportAgentSetting(operations, {
        userId: agentTwoId,
        enabled: true,
        maxOpenConversations: 1,
    });
    await updateSupportAgentSetting(operations, {
        userId: agentOneId,
        enabled: false,
        maxOpenConversations: 1,
    });
    assert.equal((await getSupportConversation(agentOne, first.id)).conversation.assignedUserId, agentOneId, "Pausing reception preserves existing work");
    await assert.rejects(() => getSupportConversation(clientA, second.id), SupportError);
    await assert.rejects(() => postSupportMessage(clientA, second.id, {
        message: "This cross-tenant reply must not be saved.",
        idempotencyKey: "support-denied-0001",
    }), SupportError);
    await reassignSupportConversation(operations, fourth.id, null);
    await assert.rejects(() => claimSupportConversation(agentOne, fourth.id), SupportError);
    await claimSupportConversation(agentTwo, fourth.id);
    await joinAssignedSupportConversation(operations,first.id);
    await postSupportMessage(agentOne, first.id, {
        message: "We are reviewing this request.",
        idempotencyKey: "support-reply-0001",
    });
    await closeSupportConversation(agentOne, first.id);
    await updateSupportAgentSetting(operations, {userId:agentOneId,enabled:true});
    await reassignSupportConversation(operations, fourth.id, null);
    await claimSupportConversation(agentOne, fourth.id);
    assert.equal((await getSupportConversation(clientB, fourth.id)).conversation.status, "open");
    await closeSupportConversation(agentOne, fourth.id);
    await reopenSupportConversation(clientB, fourth.id);
    assert.equal((await getSupportConversation(operations, fourth.id)).conversation.assignedUserId, agentTwoId);
    await reassignSupportConversation(operations, fourth.id, null);
    assert.equal((await getSupportConversation(operations, fourth.id)).conversation.status, "waiting");
    const fifth = await create(clientA, 5);
    assert.equal((await getSupportConversation(operations, fifth.id)).conversation.assignedUserId, agentOneId);
    assert.deepEqual((await listSupportAgentWorkloads(operations)).filter((agent) => agent.enabled).map((agent) => agent.openConversations).sort(), [1, 2]);
    assert.equal((await listSupportAgentWorkloadsPage(operations, { status: "enabled" })).totalItems, 2);
    assert.equal((await listSupportAgentWorkloadsPage(operations, {})).pageSize, 5);
    assert.equal((await listSupportAgentWorkloadsPage(operations, { q: "Agent One" })).items[0]?.userId, agentOneId);
    assert.equal((await listSupportAgentWorkloadsPage(operations, { status: "disabled" })).totalItems, 1);
    assert.deepEqual(await getSupportAgentSummary(operations), {
        totalAgents: 3,
        enabledAgents: 2,
        availableAgents: 2,
        openAssignments: 3,
        waitingConversations: 1,
    });
    assert.equal((await db.prepare("SELECT COUNT(*) total FROM support_assignments").get() as {
        total: number;
    }).total, 8);
    assert.ok((await db.prepare("SELECT COUNT(*) total FROM support_events").get() as {
        total: number;
    }).total >= 16);
    const visitorNow = Date.now() + 20000;
    const visitorCountBeforeInvalid = Number((await db.prepare("SELECT COUNT(*) total FROM support_conversations WHERE participant_kind='visitor'").get() as {
        total: number;
    }).total);
    await assert.rejects(() => createPublicSupportConversation({
        category: "general",
        email: "invalid",
        phone: "+251911223344",
        message: "This invalid request must not be stored.",
        idempotencyKey: "public-support-invalid-0001",
    }, "visitor-ip-invalid", visitorNow), (error: unknown) => error instanceof SupportError && error.code === "email_required");
    await assert.rejects(() => createPublicSupportConversation({
        category: "general",
        email: "visitor@example.test",
        phone: "12",
        message: "This invalid request must not be stored.",
        idempotencyKey: "public-support-invalid-0002",
    }, "visitor-ip-invalid", visitorNow), (error: unknown) => error instanceof SupportError && error.code === "phone_required");
    assert.equal(Number((await db.prepare("SELECT COUNT(*) total FROM support_conversations WHERE participant_kind='visitor'").get() as {
        total: number;
    }).total), visitorCountBeforeInvalid, "invalid visitor contacts create no support row");
    const visitor = await createPublicSupportConversation({
        category: "general",
        name: "Test visitor", origin: "Addis Ababa", destination: "Adama",
        email: "Visitor@Example.Test",
        phone: "+251 (911) 223-344",
        message: "Please help me update my page.",
        idempotencyKey: "public-support-create-0001",
    }, "visitor-ip-one", visitorNow);
    const visitorThread = await getPublicSupportConversation(visitor.token, visitorNow + 1);
    assert.equal(visitorThread.category, "general");
    assert.equal(visitorThread.messages[0]?.sender, "visitor");
    assert.equal("visitorEmail" in visitorThread, false, "the public thread projection does not echo private reconnect details");
    const storedVisitorContact = await db.prepare("SELECT visitor_email,visitor_phone FROM support_conversations WHERE id=?").get(visitor.id) as {
        visitor_email: string;
        visitor_phone: string;
    };
    assert.equal(storedVisitorContact.visitor_email, "visitor@example.test", "help retains private reconnect email");
    assert.equal(storedVisitorContact.visitor_phone, "+251911223344", "visitor phone is normalized before persistence");
    await assert.rejects(() => getPublicSupportConversation(`${visitor.token}x`, visitorNow + 1), SupportError);
    await assert.rejects(() => getSupportConversation(clientA, visitor.id), SupportError);
    await assert.rejects(() => getSupportConversation(operations, visitor.id),e=>e instanceof SupportError&&e.code==='not_found');
    const stagedPdf = await stageSupportAttachment(new File(["%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF"], "production requirements.pdf", { type: "application/pdf" }));
    assert.ok(stagedPdf, "a valid PDF stages in private support storage");
    const visitorReply = await postPublicSupportMessage(visitor.token, {
        message: "The requirement is for a short production run.",
        idempotencyKey: "public-support-reply-0001",
        attachment: stagedPdf,
    }, "visitor-ip-one", visitorNow + 2);
    const attachmentRow = await db.prepare("SELECT id FROM support_attachments WHERE message_id=?").get(visitorReply.id) as {
        id: number;
    };
    assert.ok(attachmentRow.id, "the support attachment is linked to its message");
    const publicAttachment = await getPublicSupportAttachment(visitor.token, attachmentRow.id, visitorNow + 2);
    assert.equal(publicAttachment.original_name, "production requirements.pdf");
    assert.equal((await readSupportAttachment(publicAttachment.storage_key, publicAttachment.mime_type))?.contentType, "application/pdf");
    await assert.rejects(() => getSupportAttachment(operations, visitor.id, attachmentRow.id),SupportError);
    await assert.rejects(() => getSupportAttachment(clientA, visitor.id, attachmentRow.id), SupportError);
    await assert.rejects(() => getPublicSupportAttachment(`${visitor.token}x`, attachmentRow.id, visitorNow + 2), SupportError);
    assert.equal((await getPublicSupportConversation(visitor.token, visitorNow + 2)).messages.at(-1)?.attachment?.id, attachmentRow.id);
    const duplicateStage = await stageSupportAttachment(new File(["%PDF-1.7\nduplicate\n%%EOF"], "duplicate.pdf", { type: "application/pdf" }));
    const duplicateVisitorReply = await postPublicSupportMessage(visitor.token, {
        message: "The requirement is for a short production run.",
        idempotencyKey: "public-support-reply-0001",
        attachment: duplicateStage,
    }, "visitor-ip-one", visitorNow + 3);
    assert.equal(visitorReply.duplicate, false);
    assert.equal(duplicateVisitorReply.duplicate, true);
    await duplicateStage?.discard();
    assert.equal(Number((await db.prepare("SELECT COUNT(*) total FROM support_attachments WHERE message_id=?").get(visitorReply.id) as {
        total: number;
    }).total), 1, "an idempotent retry does not create a second attachment row");
    await assert.rejects(() => stageSupportAttachment(new File(["not a real file"], "deceptive.pdf", { type: "application/pdf" })), /Only valid JPEG, PNG, WebP, and PDF/);
    await assert.rejects(() => postAssignedSupportReply(operations, visitor.id, {
        message: "A team member will review the request.",
        idempotencyKey: "public-support-staff-0001",
    }, visitorNow + 4),SupportError);
    assert.equal((await getPublicSupportConversation(visitor.token, visitorNow + 5)).messages.at(-1)?.sender, "visitor");
    await assert.rejects(() => closePublicSupportConversation(`${visitor.token}x`, visitorNow + 6), SupportError);
    assert.equal((await closePublicSupportConversation(visitor.token, visitorNow + 6)).duplicate, false, "visitor can end the owned active chat");
    assert.equal((await closePublicSupportConversation(visitor.token, visitorNow + 7)).duplicate, true, "visitor close is idempotent");
    assert.equal((await getPublicSupportConversation(visitor.token, visitorNow + 8)).status, "closed");
    assert.equal(Number((await db.prepare("SELECT COUNT(*) total FROM support_assignments WHERE conversation_id=? AND released_at IS NULL").get(visitor.id) as {
        total: number;
    }).total), 0, "visitor close releases active staff assignment");
    await assert.rejects(() => postPublicSupportMessage(visitor.token, {
        message: "This reply must not reopen a closed conversation.",
        idempotencyKey: "public-support-closed-0001",
    }, "visitor-ip-one", visitorNow + 9), (error: unknown) => error instanceof SupportError && error.code === "closed");
    await assert.rejects(() => getPublicSupportConversation(visitor.token, visitor.expiresAt + 1), SupportError);

    const example = await create(clientB, 99);
    await db.prepare('UPDATE businesses SET is_demo=1 WHERE id=?').run(businessB);
    await db.prepare("UPDATE support_conversations SET public_ref='DEMO-SUP-00099' WHERE id=?").run(example.id);
    await db.prepare("UPDATE support_messages SET idempotency_key='demo-support-client-99' WHERE conversation_id=?").run(example.id);
    const searchExample={q:'DEMO-SUP-00099'};
    assert.equal((await listSupportConversations(clientB,searchExample)).items[0]?.isExample,true);
    assert.equal((await listSupportConversations(clientB,{...searchExample,hideExamples:true})).totalItems,0);
    assert.equal((await getSupportConversation(clientB,example.id)).messages[0].isExample,true);
    const realReply=await postSupportMessage(clientB,example.id,{
      message:'Please check my actual delivery schedule.',
      idempotencyKey:'real-customer-reply-99',
    });
    assert.equal((await listSupportConversations(clientB,{...searchExample,hideExamples:true})).items[0]?.id,example.id);
    assert.deepEqual((await getSupportConversation(clientB,example.id,true)).messages.map(message=>message.id),[realReply.id]);
    assert.equal((await getSupportConversation(clientB,example.id)).messages.length,2);
    await db.prepare("UPDATE users SET email='team-99@demo.mirtpage.local' WHERE id=?").run(agentOneId);
    const agentExample={q:'team-99@demo.mirtpage.local'};
    assert.equal((await listSupportAgentWorkloadsPage(operations,agentExample)).items[0]?.isExample,true);
    assert.equal((await listSupportAgentWorkloadsPage(operations,{...agentExample,hideExamples:true})).totalItems,0);
    assert.equal((await getSupportAgentSummary(operations,true)).totalAgents,2);

    assert.equal((await db.prepare("SELECT COUNT(*) total FROM pg_constraint WHERE connamespace=current_schema()::regnamespace AND NOT convalidated").get()).total, 0);
    await closeDbForTests();
    fs.rmSync(root, { recursive: true, force: true });
    console.log("Support tenant scope, visitor contact validation, anonymous token isolation, balanced unlimited assignment, pause/claim, messaging, expiry, close, reopen, and reassignment passed.");
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});
