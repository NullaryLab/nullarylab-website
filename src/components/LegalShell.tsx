import Image from "next/image";
import Link from "next/link";
import Footer from "./Footer";

export default function LegalShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/assets/nullarylab-logo-01.svg"
              alt="NullaryLab"
              width={120}
              height={38}
              className="h-7 w-auto"
            />
          </Link>
          <Link
            href="/"
            className="mono text-[11px] uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
          >
            ← Back to site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <span className="mono text-[11px] uppercase tracking-[0.2em] text-emerald-accent">
          Legal
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-ink-muted">
          {children}
        </div>
      </main>

      <Footer />
    </>
  );
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-medium text-ink">{heading}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}