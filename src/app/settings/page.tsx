import type { Metadata } from "next";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { getGoals } from "@/lib/log";
import { GoalsForm } from "@/components/goals-form";

export const metadata: Metadata = { title: "Goals" };

export default function SettingsPage() {
    return (
        <div className="space-y-5">
            <div>
                <p className="eyebrow">Your daily targets</p>
                <h1 className="font-display text-4xl italic leading-tight">Goals</h1>
                <p className="mt-1 text-sm text-muted">Set what feels right for you. Your day tracks against these.</p>
            </div>
            <Suspense fallback={<div className="card h-72 animate-pulse" />}>
                <Settings />
            </Suspense>
        </div>
    );
}

async function Settings() {
    const user = await requireUser();
    const goals = await getGoals(user);

    return (
        <>
            <GoalsForm goals={goals} />
            <form action={signOut} className="card flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="eyebrow">Signed in as</p>
                    <p className="truncate text-sm">{user.email}</p>
                </div>
                <button type="submit" className="btn-ghost shrink-0 px-5 py-2.5 text-sm">
                    Sign out
                </button>
            </form>
        </>
    );
}
