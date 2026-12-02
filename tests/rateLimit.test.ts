import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  isRateLimitConfigured,
  limitInquiry,
  limitLogin,
  getClientIp,
} from "@/lib/rateLimit";

describe("rateLimit (fail-open)", () => {
  const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
  const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  beforeEach(() => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    vi.resetModules();
  });

  afterEach(() => {
    if (originalUrl) process.env.UPSTASH_REDIS_REST_URL = originalUrl;
    if (originalToken) process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
  });

  it("reports not configured without env vars", () => {
    expect(isRateLimitConfigured()).toBe(false);
  });

  it("allows inquiries when not configured", async () => {
    const res = await limitInquiry("1.2.3.4");
    expect(res.ok).toBe(true);
  });

  it("allows logins when not configured", async () => {
    const res = await limitLogin("1.2.3.4", "a@b.co");
    expect(res.ok).toBe(true);
  });
});

describe("getClientIp", () => {
  it("reads the first x-forwarded-for address", () => {
    const h = new Headers({ "x-forwarded-for": "9.9.9.9, 8.8.8.8" });
    expect(getClientIp(h)).toBe("9.9.9.9");
  });

  it("falls back to x-real-ip", () => {
    const h = new Headers({ "x-real-ip": "7.7.7.7" });
    expect(getClientIp(h)).toBe("7.7.7.7");
  });

  it("returns empty string when unknown", () => {
    expect(getClientIp(new Headers())).toBe("");
  });
});