// ============================================================================
// Admin Security Unit Tests: PBKDF2-HMAC-SHA256 cross-runtime verification,
// HMAC-SHA256 Session Tokens (expiry, tampering), and GitHub Allowlist
// ============================================================================

import assert from "node:assert/strict";
import { test, describe } from "node:test";
import { pbkdf2Sync } from "node:crypto";
import {
  isAllowedAdminGithub,
  verifyPbkdf2Password,
  signAdminSessionToken,
  verifyAdminSessionToken,
} from "../src/services/admin_auth";

describe("Admin Auth: isAllowedAdminGithub", () => {
  test("matches configured username case-insensitively and fails closed", () => {
    assert.equal(isAllowedAdminGithub("davidkorenblit", "davidkorenblit"), true);
    assert.equal(isAllowedAdminGithub("DavidKorenblit", "davidkorenblit"), true);
    assert.equal(isAllowedAdminGithub("otheruser", "davidkorenblit"), false);
    assert.equal(isAllowedAdminGithub("davidkorenblit", ""), false);
    assert.equal(isAllowedAdminGithub(null, "davidkorenblit"), false);
  });
});

describe("Admin Auth: verifyPbkdf2Password", () => {
  test("verifies hash generated identically to Python hashlib.pbkdf2_hmac (100k iters)", async () => {
    const saltHex = "0123456789abcdef0123456789abcdef";
    const password = "AdminStrongPassword!2026";
    const storedHashHex = pbkdf2Sync(
      Buffer.from(password, "utf8"),
      Buffer.from(saltHex, "hex"),
      100000,
      32,
      "sha256"
    ).toString("hex");

    assert.equal(await verifyPbkdf2Password(password, storedHashHex, saltHex, 100000), true);
    assert.equal(await verifyPbkdf2Password("WrongPass", storedHashHex, saltHex, 100000), false);
    assert.equal(await verifyPbkdf2Password("", storedHashHex, saltHex, 100000), false);
  });
});

describe("Admin Auth: HMAC Session Tokens", () => {
  const secret = "test-super-long-random-session-secret-32chars";

  test("signs and verifies valid session token", async () => {
    const token = await signAdminSessionToken("rootadmin", "davidkorenblit", secret, 7200);
    const verified = await verifyAdminSessionToken(token, secret);
    assert.ok(verified);
    assert.equal(verified.sub, "rootadmin");
    assert.equal(verified.github, "davidkorenblit");
  });

  test("rejects tampered token, wrong secret, or expired token", async () => {
    const token = await signAdminSessionToken("rootadmin", "davidkorenblit", secret, 60);
    const [payload, sig] = token.split(".");
    const tampered = `${payload}x.${sig}`;

    assert.equal(await verifyAdminSessionToken(tampered, secret), null);
    assert.equal(await verifyAdminSessionToken(token, "wrong-secret"), null);

    // Simulate clock 2 minutes in the future
    const futureEpoch = Math.floor(Date.now() / 1000) + 120;
    assert.equal(await verifyAdminSessionToken(token, secret, futureEpoch), null);
  });
});
