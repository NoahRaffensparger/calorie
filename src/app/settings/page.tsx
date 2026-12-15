import type { Metadata } from "next";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { getGoals } from "@/lib/log";
import { GoalsForm } from "@/components/goals-form";

export const metadata: Metadata = { title: "Goals" };

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-lg font-semibold">Daily goals</h1>
                <p className="text-sm text-muted">Set targets that suit you. Your dashboard tracks progress against them.</p>
            </div>
            <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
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
            <form action={signOut} className="card flex items-center justify-between">
                <span className="truncate text-sm text-muted">{user.email}</span>
                <button type="submit" className="btn-ghost">
                    Sign out
                </button>
            </form>
        </>
    );
}
