"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { inquirySchema } from "@/lib/validation";
import { CONTACT_EMAIL } from "@/lib/site";
import { getClientIp, limitInquiry } from "@/lib/rateLimit";

export interface ActionState {
  ok: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export async function submitInquiry(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? ""),
    website: String(formData.get("website") ?? ""),
  };

  // Honeypot: silently accept but do nothing if filled (bot).
  if (raw.website.trim().length > 0) {
    return { ok: true, message: "Thank you — your inquiry has been received." };
  }

  // Abuse protection (fail-open when Upstash is not configured).
  const ip = getClientIp(await headers());
  const limit = await limitInquiry(ip);
  if (!limit.ok) {
    return {
      ok: false,
      message: "Too many requests. Please try again in a few minutes.",
    };
  }

  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] = [...(errors[key] ?? []), issue.message];
    }
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      errors,
    };
  }

  const { name, email, topic, message } = parsed.data;

  // Without Supabase configured (local preview), acknowledge without persisting.
  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      message:
        "Thank you — your inquiry has been received (preview mode: not persisted).",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    name,
    email,
    topic,
    message,
  });

  if (error) {
    return {
      ok: false,
      message: "We couldn't save your inquiry. Please try again shortly.",
    };
  }

  // Optional email alert — fails silently if RESEND_API_KEY is unset.
  await sendInquiryAlert({ name, email, topic, message }).catch(() => undefined);

  revalidatePath("/admin");
  return { ok: true, message: "Thank you — your inquiry has been received." };
}

async function sendInquiryAlert(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: "NullaryLab <onboarding@resend.dev>",
    to: CONTACT_EMAIL,
    replyTo: input.email,
    subject: `[NullaryLab] New inquiry: ${input.topic}`,
    text: [
      `New collaboration inquiry`,
      ``,
      `Name:  ${input.name}`,
      `Email: ${input.email}`,
      `Topic: ${input.topic}`,
      ``,
      input.message,
    ].join("\n"),
  });
}