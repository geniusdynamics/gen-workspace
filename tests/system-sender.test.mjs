import assert from "node:assert/strict";
import test, { after } from "node:test";
import { loadFixture } from "./helpers/fixtures.mjs";

const fixture = await loadFixture({ name: "system-sender", entryPoint: "src/lib/email/system-sender-utils.ts", mocks: {} });
const { chooseSystemSender, parseSystemFrom, systemSenderCandidates } = await fixture.import();
after(() => fixture.dispose());

const senders = [
	{ provider: "cloudflare", variable: "CF_SYSTEM_EMAIL_FROM" },
	{ provider: "resend", variable: "RESEND_SYSTEM_EMAIL_FROM" },
];

test("parses bare and display-name addresses", () => {
	assert.deepEqual(parseSystemFrom("No-Reply@Example.com"), { address: "no-reply@example.com", name: null, hostname: "example.com" });
	assert.deepEqual(parseSystemFrom('Mailflare <no-reply@example.com>'), { address: "no-reply@example.com", name: "Mailflare", hostname: "example.com" });
	assert.deepEqual(parseSystemFrom('"My App" <a@b.co>'), { address: "a@b.co", name: "My App", hostname: "b.co" });
	assert.equal(parseSystemFrom("not an address"), null);
	assert.equal(parseSystemFrom(""), null);
	assert.equal(parseSystemFrom(undefined), null);
});

test("a provider reads its own variable first, then the shared one, never another provider's", () => {
	const env = { SYSTEM_EMAIL_FROM: "shared@example.com", RESEND_SYSTEM_EMAIL_FROM: "resend@example.com" };
	const candidates = systemSenderCandidates(env, senders);
	assert.deepEqual(candidates.map((c) => [c.provider, c.address, c.variable, c.name]), [
		["cloudflare", "shared@example.com", "SYSTEM_EMAIL_FROM", "Gen Workspace"],
		["resend", "resend@example.com", "RESEND_SYSTEM_EMAIL_FROM", "Gen Workspace"],
	]);
	// With Resend only set for Resend, Cloudflare does not borrow it.
	assert.deepEqual(systemSenderCandidates({ RESEND_SYSTEM_EMAIL_FROM: "r@example.com" }, senders).map((c) => c.provider), ["resend"]);
	assert.deepEqual(systemSenderCandidates({ CF_SYSTEM_EMAIL_FROM: "c@example.com" }, [senders[1]]), []);
	assert.deepEqual(systemSenderCandidates({}, senders), []);
});

test("an explicitly configured sender name is preserved", () => {
	const env = { SYSTEM_EMAIL_FROM: "Mailflare <shared@example.com>", RESEND_SYSTEM_EMAIL_FROM: "Customer Support <resend@example.com>" };
	assert.deepEqual(systemSenderCandidates(env, senders).map(({ name }) => name), ["Mailflare", "Customer Support"]);
});

test("the sender is usable only when its domain sends through the same provider", () => {
	const candidates = systemSenderCandidates({ SYSTEM_EMAIL_FROM: "no-reply@example.com" }, senders);
	const domains = [{ hostname: "example.com", provider: "resend" }];
	assert.equal(chooseSystemSender(candidates, domains, () => true)?.provider, "resend");
	assert.equal(chooseSystemSender(candidates, domains, () => false), null);
	assert.equal(chooseSystemSender(candidates, [{ hostname: "example.com", provider: "none" }], () => true), null);
	assert.equal(chooseSystemSender(candidates, [{ hostname: "other.com", provider: "resend" }], () => true), null);
	assert.equal(chooseSystemSender(candidates, domains, () => true, "other.com"), null, "a requested domain is respected");
	assert.equal(chooseSystemSender(candidates, domains, () => true, "EXAMPLE.com")?.address, "no-reply@example.com");
});
