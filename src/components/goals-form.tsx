"use client";

import { useActionState } from "react";
import { updateGoals, type FormState } from "@/app/actions";
import type { Goals } from "@/lib/log";

const FIELDS = [
    { name: "calories", label: "Calories", unit: "kcal", key: "calorieGoal" },
    { name: "protein", label: "Protein", unit: "g", key: "proteinGoal" },
    { name: "carbs", label: "Carbs", unit: "g", key: "carbsGoal" },
    { name: "fat", label: "Fat", unit: "g", key: "fatGoal" },
] as const;

export function GoalsForm({ goals }: { goals: Goals }) {
    const [state, action, pending] = useActionState<FormState, FormData>(updateGoals, {});

    return (
        <form action={action} className="card space-y-4">
            <div className="grid grid-cols-2 gap-3">
                {FIELDS.map((f) => (
                    <label key={f.name} className="text-sm">
                        <span className="mb-1 block text-muted">
                            {f.label} ({f.unit})
                        </span>
                        <input
                            name={f.name}
                            type="number"
                            inputMode="numeric"
                            min={f.name === "calories" ? 500 : 0}
                            step="1"
                            required
                            className="field"
                            defaultValue={goals[f.key]}
                        />
                    </label>
                ))}
            </div>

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
                {pending ? "Saving…" : "Save goals"}
            </button>
        </form>
    );
}
