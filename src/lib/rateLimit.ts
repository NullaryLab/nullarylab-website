import { createHash } from "crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const URL = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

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
      limiter: Ratelimit.slidingWindow(5, "10 m"),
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
      limiter: Ratelimit.slidingWindow(5, "10 m"),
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

export interface LimitResult {
  ok: boolean;
  remaining: number;
  reset: number;
}

const ALLOW: LimitResult = { ok: true, remaining: 1, reset: 0 };

export async function limitInquiry(ip: string): Promise<LimitResult> {
  const limiter = getInquiryLimiter();
  if (!limiter || !ip) return ALLOW;
  try {
    const res = await limiter.limit(hashToken(ip));
    return { ok: res.success, remaining: res.remaining, reset: res.reset };
  } catch {
    // Fail open: never block a real user if Redis is unavailable.
    return ALLOW;
  }
}

export async function limitLogin(ip: string, email: string): Promise<LimitResult> {
  const limiter = getLoginLimiter();
  if (!limiter || !ip) return ALLOW;
  try {
    const res = await limiter.limit(hashToken(`${ip}:${email.toLowerCase()}`));
    return { ok: res.success, remaining: res.remaining, reset: res.reset };
  } catch {
    return ALLOW;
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