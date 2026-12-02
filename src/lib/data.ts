import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  MOCK_SITE_CONFIG,
  MOCK_RESEARCH_NOTES,
  MOCK_OSS_ROADMAP,
} from "@/lib/mockData";
import type {
  ResearchNote,
  OssRoadmapItem,
  SiteConfigRow,
  Inquiry,
} from "@/lib/types";

export async function getSiteConfig(): Promise<SiteConfigRow[]> {
  if (!isSupabaseConfigured()) return MOCK_SITE_CONFIG;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_config")
      .select("*")
      .order("key");
    if (error || !data) return MOCK_SITE_CONFIG;
    return data as SiteConfigRow[];
  } catch {
    return MOCK_SITE_CONFIG;
  }
}

export async function getPublishedResearchNotes(): Promise<ResearchNote[]> {
  if (!isSupabaseConfigured()) {
    return MOCK_RESEARCH_NOTES.filter((n) => n.published);
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("research_notes")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (error || !data) {
      return MOCK_RESEARCH_NOTES.filter((n) => n.published);
    }
    return data as ResearchNote[];
  } catch {
    return MOCK_RESEARCH_NOTES.filter((n) => n.published);
  }
}

export async function getOssRoadmap(): Promise<OssRoadmapItem[]> {
  if (!isSupabaseConfigured()) return MOCK_OSS_ROADMAP;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("oss_roadmap")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data) return MOCK_OSS_ROADMAP;
    return data as OssRoadmapItem[];
  } catch {
    return MOCK_OSS_ROADMAP;
  }
}

export function configValue(
  config: SiteConfigRow[],
  key: string,
  fallback = "",
): string {
  return config.find((c) => c.key === key)?.value ?? fallback;
}

// --- Admin data (authenticated views) ---

export async function getAllResearchNotes(): Promise<ResearchNote[]> {
  if (!isSupabaseConfigured()) return MOCK_RESEARCH_NOTES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("research_notes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return MOCK_RESEARCH_NOTES;
    return data as ResearchNote[];
  } catch {
    return MOCK_RESEARCH_NOTES;
  }
}

export async function getInquiries(): Promise<Inquiry[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data as Inquiry[];
  } catch {
    return [];
  }
}