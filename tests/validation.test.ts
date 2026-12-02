import { describe, it, expect } from "vitest";
import {
  inquirySchema,
  roadmapItemSchema,
  researchNoteSchema,
} from "@/lib/validation";

const validInquiry = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  topic: "Open Source",
  message: "x".repeat(25),
  website: "",
};

describe("inquirySchema", () => {
  it("accepts a valid inquiry", () => {
    expect(inquirySchema.safeParse(validInquiry).success).toBe(true);
  });

  it("rejects a too-short message", () => {
    const res = inquirySchema.safeParse({ ...validInquiry, message: "short" });
    expect(res.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const res = inquirySchema.safeParse({ ...validInquiry, email: "nope" });
    expect(res.success).toBe(false);
  });

  it("rejects a filled honeypot (website must be empty)", () => {
    const res = inquirySchema.safeParse({ ...validInquiry, website: "bot" });
    expect(res.success).toBe(false);
  });
});

describe("roadmapItemSchema", () => {
  const base = {
    repo_name: "nullary-tooling",
    description: "A useful open-source tool",
    language: "TypeScript",
    status: "IN_PREP",
    github_url: "",
    sort_order: 1,
  };

  it("accepts a valid item", () => {
    expect(roadmapItemSchema.safeParse(base).success).toBe(true);
  });

  it("rejects an invalid status", () => {
    expect(
      roadmapItemSchema.safeParse({ ...base, status: "DONE" }).success,
    ).toBe(false);
  });

  it("rejects a non-URL github_url", () => {
    expect(
      roadmapItemSchema.safeParse({ ...base, github_url: "not a url" }).success,
    ).toBe(false);
  });
});

describe("researchNoteSchema", () => {
  it("requires a title of at least 3 chars", () => {
    const res = researchNoteSchema.safeParse({
      code: "NL-1",
      title: "ab",
      category: "Risk",
      abstract: "long enough abstract",
    });
    expect(res.success).toBe(false);
  });
});