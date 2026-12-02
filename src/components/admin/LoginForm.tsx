"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { signIn } from "@/actions/auth";
import type { ActionState } from "@/actions/_state";

const initial: ActionState = { ok: true, message: "" };

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initial);

  return (
    <form action={formAction} className="panel w-full max-w-sm p-6">
      <div>
        <label
          htmlFor="email"
          className="mono mb-1.5 block text-[11px] uppercase tracking-wider text-ink-muted"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-emerald-accent/60"
        />
      </div>

      <div className="mt-4">
        <label
          htmlFor="password"
          className="mono mb-1.5 block text-[11px] uppercase tracking-wider text-ink-muted"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none transition-colors focus:border-emerald-accent/60"
        />
      </div>

      {state.message && (
        <p className="mt-4 text-sm text-amber-accent">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogIn className="h-4 w-4" />
        )}
        Sign in
      </button>

      <p className="mono mt-4 text-center text-[10px] uppercase tracking-wider text-ink-faint">
        Authorized personnel only
      </p>
    </form>
  );
}