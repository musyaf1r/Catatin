import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  return safeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createToken(userId: string, expiresAt: number, secret: string) {
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function readToken(token: string, secret: string) {
  const [userId, expiresAt, signature] = token.split(".");
  if (!userId || !expiresAt || !signature) return null;
  const expected = sign(`${userId}.${expiresAt}`, secret);
  if (!safeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  return Number(expiresAt) > Date.now() ? userId : null;
}