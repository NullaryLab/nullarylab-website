import { createHash } from "crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const URL = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

const INQUIRY_LIMIT = 5;
const LOGIN_LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function isRateLimitConfigured(): boolean {
  return Boolean(URL && TOKEN);
}

let redis: Redis | null = null;
let inquiryLimiter: Ratelimit | null = null;
let loginLimiter: Ratelimit | null = null;

function getRedis(): Redis | null {
  if (!isRateLimitConfigured()) return null;
  if (!redis) {
    redis = new Redis({ url: URL as string, token: TOKEN as string });
  }
  return redis;
}

function getInquiryLimiter(): Ratelimit | null {
  if (!isRateLimitConfigured()) return null;
  if (!inquiryLimiter) {
    inquiryLimiter = new Ratelimit({
      redis: getRedis() as Redis,
      limiter: Ratelimit.slidingWindow(INQUIRY_LIMIT, "10 m"),
      prefix: "inquiry",
    });
  }
  return inquiryLimiter;
}

function getLoginLimiter(): Ratelimit | null {
  if (!isRateLimitConfigured()) return null;
  if (!loginLimiter) {
    loginLimiter = new Ratelimit({
      redis: getRedis() as Redis,
      limiter: Ratelimit.slidingWindow(LOGIN_LIMIT, "10 m"),
      prefix: "login",
    });
  }
  return loginLimiter;
}

/**
 * Hash a value (e.g. client IP) with a salt so we never store raw IPs.
 */
export function hashToken(value: string): string {
  const salt = process.env.RATE_LIMIT_SALT || "nullarylab-rate-limit";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

// --- In-memory sliding-window fallback (per instance) ---
const memoryWindows = new Map<string, number[]>();
let lastSweep = 0;

function memoryLimit(key: string, limit: number): boolean {
  const now = Date.now();
  if (now - lastSweep > WINDOW_MS) {
    lastSweep = now;
    for (const [k, arr] of memoryWindows) {
      const kept = arr.filter((t) => now - t < WINDOW_MS);
      if (kept.length === 0) memoryWindows.delete(k);
      else memoryWindows.set(k, kept);
    }
  }
  const arr = (memoryWindows.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= limit) {
    memoryWindows.set(key, arr);
    return false;
  }
  arr.push(now);
  memoryWindows.set(key, arr);
  return true;
}

export interface LimitResult {
  ok: boolean;
  remaining: number;
  reset: number;
}

const ALLOW: LimitResult = { ok: true, remaining: 1, reset: 0 };
const DENY: LimitResult = { ok: false, remaining: 0, reset: 0 };

export async function limitInquiry(ip: string): Promise<LimitResult> {
  if (!ip) return ALLOW;
  const limiter = getInquiryLimiter();
  if (limiter) {
    try {
      const res = await limiter.limit(hashToken(ip));
      return { ok: res.success, remaining: res.remaining, reset: res.reset };
    } catch {
      // fall through to memory
    }
  }
  // Memory fallback. If it somehow throws, allow (public form availability).
  try {
    return memoryLimit(`inquiry:${hashToken(ip)}`, INQUIRY_LIMIT) ? ALLOW : DENY;
  } catch {
    return ALLOW;
  }
}

export async function limitLogin(ip: string, email: string): Promise<LimitResult> {
  if (!ip) return ALLOW;
  const key = hashToken(`${ip}:${email.toLowerCase()}`);
  const limiter = getLoginLimiter();
  if (limiter) {
    try {
      const res = await limiter.limit(key);
      return { ok: res.success, remaining: res.remaining, reset: res.reset };
    } catch {
      // fall through to memory (fail-closed)
    }
  }
  // Memory fallback — login fails closed if even this throws.
  try {
    return memoryLimit(`login:${key}`, LOGIN_LIMIT) ? ALLOW : DENY;
  } catch {
    return DENY;
  }
}

/**
 * Best-effort client IP from proxy headers. Returns "" when unknown.
 */
export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() ?? "";
}