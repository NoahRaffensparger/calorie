"use client";

import { useActionState, useState } from "react";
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
        <form action={signingUp ? upAction : inAction} className="card space-y-4">
            <label className="block text-sm">
                <span className="mb-1 block text-muted">Email</span>
                <input name="email" type="email" className="field" autoComplete="email" required />
            </label>
            <label className="block text-sm">
                <span className="mb-1 block text-muted">Password</span>
                <input
                    name="password"
                    type="password"
                    className="field"
                    autoComplete={signingUp ? "new-password" : "current-password"}
                    minLength={signingUp ? 8 : undefined}
                    required
                />
            </label>

            {state.error && (
                <p className="text-sm text-danger" role="alert">
                    {state.error}
                </p>
            )}
            {state.message && (
                <p className="text-sm text-accent" role="status">
                    {state.message}
                </p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={pending}>
                {pending ? "One moment…" : signingUp ? "Create account" : "Sign in"}
            </button>

            <p className="text-center text-sm text-muted">
                {signingUp ? "Already have an account?" : "New here?"}{" "}
                <button type="button" className="text-accent underline" onClick={() => setMode(signingUp ? "in" : "up")}>
                    {signingUp ? "Sign in" : "Create an account"}
                </button>
            </p>
        </form>
    );
}
