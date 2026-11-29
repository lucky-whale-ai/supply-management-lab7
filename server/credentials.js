import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const dummyHash = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64, options);
  return `${salt}:${key.toString("hex")}`;
}

export async function matchesPassword(password, hash = dummyHash) {
  const [salt, key] = hash.split(":");
  const candidate = await derive(password, salt, 64, options);
  return timingSafeEqual(Buffer.from(key, "hex"), candidate);
}

export function hashRecoveryCode(normalizedCode) {
  return createHash("sha256").update(normalizedCode).digest("hex");
}

export function createRecoveryCode() {
  const value = randomBytes(16).toString("hex");
  return { code: value.match(/.{4}/g).join("-").toUpperCase(), hash: hashRecoveryCode(value) };
}

export function matchesRecoveryCode(normalizedCode, hash) {
  return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(hashRecoveryCode(normalizedCode), "hex"));
}
