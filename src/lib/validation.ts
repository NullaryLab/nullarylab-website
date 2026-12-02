import { z } from "zod";

export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name is too long"),
  email: z.string().trim().email("A valid email is required").max(200),
  topic: z
    .string()
    .trim()
    .min(2, "Please select a topic")
    .max(120),
  message: z
    .string()
    .trim()
    .min(20, "Message must be at least 20 characters")
    .max(5000, "Message is too long"),
  // Honeypot: real users leave this empty. Bots fill it.
  website: z.string().max(0).optional().default(""),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const researchNoteSchema = z.object({
  code: z.string().trim().min(1, "Code is required").max(32),
  title: z.string().trim().min(3, "Title is required").max(200),
  category: z.string().trim().min(1, "Category is required").max(64),
  abstract: z.string().trim().min(10, "Abstract is required").max(4000),
  methodology_md: z.string().trim().max(20000).optional().default(""),
  equation: z.string().trim().max(500).optional().default(""),
  published: z.boolean().optional().default(false),
});

export const roadmapItemSchema = z.object({
  repo_name: z.string().trim().min(2, "Repo name is required").max(120),
  description: z.string().trim().min(5, "Description is required").max(1000),
  language: z.string().trim().max(40).optional().default("TypeScript"),
  status: z.enum(["IN_PREP", "AUDITING", "RELEASED"]),
  github_url: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .max(300)
    .optional()
    .or(z.literal("")),
  sort_order: z.number().int().min(0).max(9999).optional().default(0),
});

export const siteConfigSchema = z.object({
  key: z.string().trim().min(1, "Key is required").max(64),
  value: z.string().trim().max(2000),
});