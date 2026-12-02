"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, ShieldCheck, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { signOut } from "@/actions/auth";

type Mode = "loading" | "enroll" | "challenge" | "done";

export default function MfaPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("loading");
  const [factorId, setFactorId] = useState<string>("");
  const [challengeId, setChallengeId] = useState<string>("");
  const [qr, setQr] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const bootstrap = useCallback(async () => {
    setError("");
    const supabase = createClient();
    const { data, error: listErr } = await supabase.auth.mfa.listFactors();
    if (listErr) {
      setError(listErr.message);
      return;
    }
    const verified = (data?.all ?? []).find((f) => f.status === "verified");
    if (!verified) {
      const { data: enroll, error: enrollErr } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "NullaryLab Admin",
      });
      if (enrollErr || !enroll) {
        setError(enrollErr?.message ?? "Failed to start enrollment.");
        return;
      }
      setFactorId(enroll.id);
      setQr(enroll.totp.qr_code);
      setSecret(enroll.totp.secret);
      // verify() needs a challenge UUID even during enrollment; without it
      // Supabase tries to parse "" as a UUID and errors.
      const { data: enrollChallenge, error: enrollChErr } =
        await supabase.auth.mfa.challenge({ factorId: enroll.id });
      if (enrollChErr || !enrollChallenge) {
        setError(
          enrollChErr?.message ?? "Failed to start enrollment challenge.",
        );
        return;
      }
      setChallengeId(enrollChallenge.id);
      setMode("enroll");
      return;
    }
    setFactorId(verified.id);
    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({
      factorId: verified.id,
    });
    if (chErr || !challenge) {
      setError(chErr?.message ?? "Failed to start challenge.");
      return;
    }
    setChallengeId(challenge.id);
    setMode("challenge");
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  async function verify() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: vErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId,
      code: code.trim(),
    });
    setBusy(false);
    if (vErr) {
      setError(vErr.message);
      return;
    }
    setMode("done");
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="panel w-full max-w-sm p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-emerald-accent" />
        <h1 className="text-sm font-medium text-ink">Two-factor authentication</h1>
      </div>

      {mode === "loading" && (
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Preparing…
        </p>
      )}

      {mode === "enroll" && (
        <div className="mt-4 space-y-3">
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Scan this QR code with an authenticator app (e.g. Google
            Authenticator, 1Password), then enter the 6-digit code.
          </p>
          {qr && (
            <div className="flex justify-center rounded-lg border border-line bg-bg p-3">
              <Image
                src={qr}
                alt="TOTP QR code"
                width={160}
                height={160}
                unoptimized
              />
            </div>
          )}
          {secret && (
            <p className="mono break-all text-[11px] text-ink-faint">
              Secret: {secret}
            </p>
          )}
          <CodeInput code={code} setCode={setCode} />
          {error && <p className="text-sm text-amber-accent">{error}</p>}
          <button
            type="submit"
            onClick={verify}
            disabled={busy || code.trim().length < 6}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Verify &amp; enable
          </button>
        </div>
      )}

      {mode === "challenge" && (
        <div className="mt-4 space-y-3">
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Enter the 6-digit code from your authenticator app to continue.
          </p>
          <CodeInput code={code} setCode={setCode} />
          {error && <p className="text-sm text-amber-accent">{error}</p>}
          <button
            type="submit"
            onClick={verify}
            disabled={busy || code.trim().length < 6}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Verify
          </button>
          <button
            type="button"
            onClick={bootstrap}
            className="mono w-full text-[11px] uppercase tracking-wider text-ink-faint hover:text-ink"
          >
            Use a different factor / restart
          </button>
        </div>
      )}

      {mode === "done" && (
        <p className="mt-4 text-sm text-emerald-accent">Verified. Redirecting…</p>
      )}

      <form action={signOut} className="mt-5 border-t border-line pt-4">
        <button
          type="submit"
          className="mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-ink-faint hover:text-ink"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </form>
    </div>
  );
}

function CodeInput({
  code,
  setCode,
}: {
  code: string;
  setCode: (v: string) => void;
}) {
  return (
    <input
      id="totp"
      name="totp"
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      maxLength={6}
      value={code}
      onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
      className="mono w-full rounded-md border border-line bg-bg px-3 py-2.5 text-center text-lg tracking-[0.5em] text-ink outline-none focus:border-emerald-accent/60"
    />
  );
}