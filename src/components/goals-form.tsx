"use client";

import { useActionState } from "react";
import { updateGoals, type FormState } from "@/app/actions";
import type { Goals } from "@/lib/log";

const FIELDS = [
    { name: "calories", label: "Calories", unit: "kcal", key: "calorieGoal", dot: "bg-accent" },
    { name: "protein", label: "Protein", unit: "g", key: "proteinGoal", dot: "bg-protein" },
    { name: "carbs", label: "Carbs", unit: "g", key: "carbsGoal", dot: "bg-carbs" },
    { name: "fat", label: "Fat", unit: "g", key: "fatGoal", dot: "bg-fat" },
] as const;

export function GoalsForm({ goals }: { goals: Goals }) {
    const [state, action, pending] = useActionState<FormState, FormData>(updateGoals, {});

    return (
        <form action={action} className="card space-y-5 p-6">
            <div className="grid grid-cols-2 gap-4">
                {FIELDS.map((f) => (
                    <label key={f.name} className="block">
                        <span className="eyebrow mb-2 flex items-center gap-1.5">
                            <span className={`size-2 rounded-full ${f.dot}`} aria-hidden />
                            {f.label}
                        </span>
                        <span className="relative block">
                            <input
                                name={f.name}
                                type="number"
                                inputMode="numeric"
                                min={f.name === "calories" ? 500 : 0}
                                step="1"
                                required
                                className="field pr-14 font-display text-2xl!"
                                defaultValue={goals[f.key]}
                            />
                            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                                {f.unit}
                            </span>
                        </span>
                    </label>
                ))}
            </div>

            {state.error && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
                    {state.error}
                </p>
            )}
            {state.message && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-strong" role="status">
                    {state.message} ✨
                </p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={pending}>
                {pending ? "Saving…" : "Save my goals"}
            </button>
        </form>
    );
}
