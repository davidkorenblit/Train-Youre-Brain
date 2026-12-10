// ============================================================================
// CodeReview Arena - Secure Admin Cryptography & Session Service
// Web Crypto PBKDF2-HMAC-SHA256 verification + HMAC-SHA256 Session Tokens
// ============================================================================

const encoder = new TextEncoder();

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function toBase64Url(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(b64url: string): string {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
  return atob(padded);
}

/**
 * Layer 1 Check: Strictly verifies GitHub username against configured secret allowlist.
 * Fails closed if allowedUsername is missing.
 */
export function isAllowedAdminGithub(
  username?: string | null,
  allowedUsername?: string | null
): boolean {
  if (!username || !allowedUsername) return false;
  const u = username.trim().toLowerCase();
  const allowed = allowedUsername.trim().toLowerCase();
  if (!u || !allowed) return false;
  return constantTimeEqual(u, allowed);
}

/**
 * Layer 2 Check: Verifies plaintext password against PBKDF2-HMAC-SHA256 stored hash.
 * Compatible with Python scripts/seed_admin.py (100,000 iterations, 32-byte key).
 */
export async function verifyPbkdf2Password(
  password: string,
  storedHashHex: string,
  saltHex: string,
  iterations = 100000
): Promise<boolean> {
  if (!password || !storedHashHex || !saltHex) return false;
  if (iterations < 10000 || iterations > 100000) return false;

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(saltHex),
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );

  const computedHex = bytesToHex(new Uint8Array(derivedBits));
  return constantTimeEqual(computedHex, storedHashHex.toLowerCase());
}

export interface AdminSessionPayload {
  sub: string;
  github: string;
  iat: number;
  exp: number;
}

async function signHmacHex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return bytesToHex(new Uint8Array(sig));
}

/**
 * Mints a signed HMAC-SHA256 admin session token valid for ttlSeconds (default 2h).
 */
export async function signAdminSessionToken(
  adminUsername: string,
  githubUsername: string,
  secret: string,
  ttlSeconds = 7200
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    sub: adminUsername,
    github: githubUsername,
    iat: now,
    exp: now + ttlSeconds,
  };
  const payloadB64 = toBase64Url(JSON.stringify(payload));
  const sigHex = await signHmacHex(payloadB64, secret);
  return `${payloadB64}.${sigHex}`;
}

/**
 * Verifies signature and expiration of an admin session token.
 */
export async function verifyAdminSessionToken(
  token: string | null | undefined,
  secret: string | null | undefined,
  nowEpochSec = Math.floor(Date.now() / 1000)
): Promise<AdminSessionPayload | null> {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigHex] = parts;
  const expectedSig = await signHmacHex(payloadB64, secret);
  if (!constantTimeEqual(sigHex, expectedSig)) return null;

  try {
    const payload: AdminSessionPayload = JSON.parse(fromBase64Url(payloadB64));
    if (!payload.exp || payload.exp <= nowEpochSec) return null;
    if (!payload.sub || !payload.github) return null;
    return payload;
  } catch {
    return null;
  }
}
