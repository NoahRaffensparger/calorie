"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn, signUp, type FormState } from "@/app/actions";

/** Sign in, or switch to creating an account. */
export function AuthForm() {
    const [mode, setMode] = useState<"in" | "up">("in");
    const [inState, inAction, inPending] = useActionState<FormState, FormData>(signIn, {});
    const [upState, upAction, upPending] = useActionState<FormState, FormData>(signUp, {});

    const signingUp = mode === "up";
    const state = signingUp ? upState : inState;
    const pending = signingUp ? upPending : inPending;

    return (
        <form action={signingUp ? upAction : inAction} className="card space-y-5 p-6">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-background p-1 text-sm" role="tablist">
                {(["in", "up"] as const).map((m) => (
                    <button
                        key={m}
                        type="button"
                        role="tab"
                        aria-selected={mode === m}
                        onClick={() => setMode(m)}
                        className="rounded-full py-2 text-muted transition-colors aria-selected:bg-surface aria-selected:font-semibold aria-selected:text-accent-strong aria-selected:shadow-sm"
                    >
                        {m === "in" ? "Sign in" : "Create account"}
                    </button>
                ))}
            </div>

            <label className="block">
                <span className="eyebrow mb-2 block">Email</span>
                <input name="email" type="email" className="field" autoComplete="email" placeholder="you@example.com" required />
            </label>
            <label className="block">
                <span className="eyebrow mb-2 block">Password</span>
                <input
                    name="password"
                    type="password"
                    className="field"
                    autoComplete={signingUp ? "new-password" : "current-password"}
                    minLength={signingUp ? 8 : undefined}
                    placeholder={signingUp ? "At least 8 characters" : "••••••••"}
                    required
                />
            </label>

            {state.error && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
                    {state.error}
                </p>
            )}
            {state.message && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-strong" role="status">
                    {state.message}
                </p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={pending}>
                {pending ? "One moment…" : signingUp ? "Create my account" : "Sign in"}
            </button>

            {signingUp && (
                <p className="text-center text-xs leading-relaxed text-muted">
                    By creating an account you agree to the{" "}
                    <Link href="/terms" className="underline underline-offset-2">
                        Terms of Use
                    </Link>{" "}
                    (including the fatsecret Platform API Terms) and{" "}
                    <Link href="/privacy" className="underline underline-offset-2">
                        Privacy Policy
                    </Link>
                    .
                </p>
            )}
        </form>
    );
}
