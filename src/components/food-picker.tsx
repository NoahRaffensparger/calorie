"use client";

import { useActionState, useState } from "react";
import { addEntry, type FormState } from "@/app/actions";
import { MEALS, round, scale, type Food, type Meal } from "@/lib/nutrition";

/** A sensible default meal for the time of day. */
function mealForNow(): Meal {
    const hour = new Date().getHours();
    if (hour < 11) return "breakfast";
    if (hour < 16) return "lunch";
    if (hour < 21) return "dinner";
    return "snack";
}

/** Choose a serving, quantity and meal for a food, then log it. */
export function FoodPicker({ food, date, onCancel }: { food: Food; date: string; onCancel?: () => void }) {
    const [state, action, pending] = useActionState<FormState, FormData>(addEntry, {});
    const [servingId, setServingId] = useState(food.servings[0]?.id ?? "");
    const [quantity, setQuantity] = useState("1");
    const [meal] = useState(mealForNow);

    const serving = food.servings.find((s) => s.id === servingId);
    const qty = Number(quantity);
    const totals = serving && qty > 0 ? scale(serving, qty) : null;

    if (!food.servings.length) {
        return <p className="card text-sm text-muted">FatSecret has no serving data for {food.name}.</p>;
    }

    return (
        <form action={action} className="card space-y-4">
            <div>
                <h2 className="font-semibold">{food.name}</h2>
                {food.brand && <p className="text-sm text-muted">{food.brand}</p>}
            </div>

            <input type="hidden" name="foodId" value={food.id} />
            <input type="hidden" name="date" value={date} />

            <div className="grid grid-cols-[1fr_6rem] gap-3">
                <label className="text-sm">
                    <span className="mb-1 block text-muted">Serving</span>
                    <select
                        name="servingId"
                        className="field"
                        value={servingId}
                        onChange={(e) => setServingId(e.target.value)}
                    >
                        {food.servings.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.description}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-sm">
                    <span className="mb-1 block text-muted">Servings</span>
                    <input
                        name="quantity"
                        className="field"
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        max="100"
                        step="any"
                        required
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                    />
                </label>
            </div>

            <fieldset>
                <legend className="mb-1 text-sm text-muted">Meal</legend>
                <div className="grid grid-cols-4 gap-2">
                    {MEALS.map((m) => (
                        <label
                            key={m}
                            className="cursor-pointer rounded-lg border border-line px-2 py-2 text-center text-sm capitalize has-checked:border-accent has-checked:bg-accent has-checked:text-accent-ink"
                        >
                            <input type="radio" name="meal" value={m} defaultChecked={m === meal} className="sr-only" />
                            {m}
                        </label>
                    ))}
                </div>
            </fieldset>

            {totals && (
                <dl className="grid grid-cols-4 gap-2 rounded-lg bg-background p-3 text-center text-sm">
                    <Stat label="Calories" value={round(totals.calories)} />
                    <Stat label="Protein" value={`${round(totals.protein)}g`} />
                    <Stat label="Carbs" value={`${round(totals.carbs)}g`} />
                    <Stat label="Fat" value={`${round(totals.fat)}g`} />
                    <Stat label="Fiber" value={`${round(totals.fiber)}g`} small />
                    <Stat label="Sugar" value={`${round(totals.sugar)}g`} small />
                    <Stat label="Sat. fat" value={`${round(totals.saturatedFat)}g`} small />
                    <Stat label="Sodium" value={`${round(totals.sodium)}mg`} small />
                </dl>
            )}

            {state.error && (
                <p className="text-sm text-danger" role="alert">
                    {state.error}
                </p>
            )}

            <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1" disabled={pending}>
                    {pending ? "Adding…" : "Add to log"}
                </button>
                {onCancel && (
                    <button type="button" className="btn-ghost" onClick={onCancel}>
                        Back
                    </button>
                )}
            </div>
        </form>
    );
}

function Stat({ label, value, small }: { label: string; value: string | number; small?: boolean }) {
    return (
        <div>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className={small ? "text-sm" : "font-semibold"}>{value}</dd>
        </div>
    );
}
