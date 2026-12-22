import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { open, safeEqual, seal, sign, verifySigned } from "../src/server/crypto";
import { can, INVITABLE_ROLES } from "../src/server/permissions";
import { hashPassword, passwordProblems, verifyPassword } from "../src/server/password";
import { generateRecoveryCodes, hashRecoveryCode, normalizeRecoveryCode } from "../src/server/recovery";
import { currentTotp, newTotpSecret, verifyTotp } from "../src/server/totp";

const key = randomBytes(32);

test("seal/open round trip, and the aad binds the value to its owner", () => {
  const sealed = seal(key, "JBSWY3DPEHPK3PXP", "mfa:admin-1");
  assert.equal(open(key, sealed, "mfa:admin-1"), "JBSWY3DPEHPK3PXP");
  assert.equal(open(key, sealed, "mfa:admin-2"), null);
  assert.equal(open(randomBytes(32), sealed, "mfa:admin-1"), null);
  assert.equal(open(key, sealed.slice(0, -2) + "xx", "mfa:admin-1"), null);
  assert.equal(open(key, "garbage", "x"), null);
});

test("signed values expire, and a different label or secret does not verify", () => {
  const token = sign(key, "mfa-pending", { a: "admin-1" }, 60);
  assert.equal(verifySigned<{ a: string }>(key, "mfa-pending", token)?.a, "admin-1");
  assert.equal(verifySigned(key, "other", token), null);
  assert.equal(verifySigned(randomBytes(32), "mfa-pending", token), null);
  assert.equal(verifySigned(key, "mfa-pending", sign(key, "mfa-pending", { a: "x" }, -1)), null);
  const [body, mac] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ a: "admin-2", exp: 9999999999 })).toString("base64url");
  assert.equal(verifySigned(key, "mfa-pending", `${forged}.${mac}`), null);
  assert.ok(body);
});

test("safeEqual compares by content, not length shortcuts", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abd"), false);
  assert.equal(safeEqual("abc", "abcd"), false);
});

test("totp accepts adjacent steps, rejects far ones and replays", () => {
  const secret = newTotpSecret();
  const now = Date.now();
  const code = currentTotp(secret, now);
  const first = verifyTotp(secret, code, null, now);
  assert.ok(first.ok);
  if (first.ok) {
    assert.equal(verifyTotp(secret, code, first.step, now).ok, false, "same code twice");
    assert.equal(verifyTotp(secret, currentTotp(secret, now - 30_000), first.step, now).ok, false, "older step than the last used");
    const next = verifyTotp(secret, currentTotp(secret, now + 30_000), first.step, now);
    assert.ok(next.ok, "next step is allowed for clock drift");
  }
  assert.equal(verifyTotp(secret, currentTotp(secret, now - 120_000), null, now).ok, false, "two minutes old");
  assert.equal(verifyTotp(secret, "12345", null, now).ok, false);
  assert.equal(verifyTotp(secret, "abcdef", null, now).ok, false);
  assert.ok(verifyTotp(secret, ` ${code.slice(0, 3)} ${code.slice(3)} `, null, now).ok, "spaces are ignored");
});

test("recovery codes: ten distinct, normalised before hashing", () => {
  const codes = generateRecoveryCodes();
  assert.equal(codes.length, 10);
  assert.equal(new Set(codes).size, 10);
  for (const c of codes) assert.match(c, /^[A-HJKMNP-Z2-9]{5}-[A-HJKMNP-Z2-9]{5}$/);
  const [first] = codes;
  assert.equal(hashRecoveryCode(key, first), hashRecoveryCode(key, first.toLowerCase().replace("-", " ")));
  assert.notEqual(hashRecoveryCode(key, first), hashRecoveryCode(randomBytes(32), first));
  assert.equal(normalizeRecoveryCode(" ab-cd "), "ABCD");
});

test("only the owner can manage the team or read the audit log", () => {
  for (const role of ["ADMIN", "EDITOR", "SUPPORT", "nonsense"]) {
    assert.equal(can(role, "team.manage"), false, role);
    assert.equal(can(role, "audit.read"), false, role);
  }
  assert.equal(can("OWNER", "team.manage"), true);
  assert.equal(can("EDITOR", "orders.read"), false);
  assert.equal(can("SUPPORT", "customers.read"), true);
  assert.equal(INVITABLE_ROLES.includes("OWNER" as never), false, "owner cannot be invited from the UI");
});

test("password hashing and rules", async () => {
  const hash = await hashPassword("correct horse battery staple");
  assert.match(hash, /^\$argon2id\$/);
  assert.equal(await verifyPassword(hash, "correct horse battery staple"), true);
  assert.equal(await verifyPassword(hash, "wrong"), false);
  assert.equal(await verifyPassword("not-a-hash", "x"), false);
  assert.ok(passwordProblems("short", "a@b.co").length);
  assert.ok(passwordProblems("sonudaryani4-and-more-text", "sonudaryani4@gmail.com").length, "contains email name");
  assert.ok(passwordProblems("aaaaaaaaaaaaaaaa", "a@b.co").length);
  assert.equal(passwordProblems("a long and unusual passphrase", "a@b.co").length, 0);
});
