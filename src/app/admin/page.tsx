import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthUser, getAal } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  getAllResearchNotes,
  getOssRoadmap,
  getSiteConfig,
  getInquiries,
} from "@/lib/data";
import Dashboard from "@/components/admin/Dashboard";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getAuthUser();
  if (!user) redirect("/admin/login");
  const aal = await getAal();
  if (aal !== "aal2") redirect("/admin/mfa");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4">
        <div className="panel p-6">
          <h1 className="text-lg font-medium text-ink">Supabase not configured</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Set <code className="mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in
            your environment, then run{" "}
            <code className="mono">supabase/schema.sql</code> in the Supabase SQL
            editor to enable the dashboard.
          </p>
        </div>
      </main>
    );
  }

  const [notes, roadmap, config, inquiries] = await Promise.all([
    getAllResearchNotes(),
    getOssRoadmap(),
    getSiteConfig(),
    getInquiries(),
  ]);

  return (
    <Dashboard
      email={user.email ?? ""}
      notes={notes}
      roadmap={roadmap}
      config={config}
      inquiries={inquiries}
    />
  );
}