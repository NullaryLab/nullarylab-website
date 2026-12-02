import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import MfaPanel from "@/components/admin/MfaPanel";

export const metadata: Metadata = {
  title: "Admin — Two-Factor",
  robots: { index: false, follow: false },
};

export default function AdminMfaPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <Image
          src="/assets/nullarylab-logo-01.svg"
          alt="NullaryLab"
          width={120}
          height={38}
          className="h-7 w-auto"
        />
      </Link>
      <MfaPanel />
      <Link
        href="/"
        className="mono mt-6 text-[11px] uppercase tracking-wider text-ink-faint transition-colors hover:text-ink"
      >
        ← Back to site
      </Link>
    </main>
  );
}