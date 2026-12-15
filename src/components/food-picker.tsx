"use client";

import { useActionState, useState } from "react";
import { addEntry, type FormState } from "@/app/actions";
import { MEALS, round, scale, type Food, type Meal } from "@/lib/nutrition";
import { MinusIcon, PlusIcon } from "@/components/icons";

/** A sensible default meal for the time of day. */
function mealForNow(): Meal {
    const hour = new Date().getHours();
    if (hour < 11) return "breakfast";
    if (hour < 16) return "lunch";
    if (hour < 21) return "dinner";
    return "snack";
}

type Props = { food: Food; date: string; meal?: Meal; onCancel?: () => void };

/** Choose a serving, quantity and meal for a food, then log it. */
export function FoodPicker({ food, date, meal, onCancel }: Props) {
    const [state, action, pending] = useActionState<FormState, FormData>(addEntry, {});
    const [servingId, setServingId] = useState(food.servings[0]?.id ?? "");
    const [quantity, setQuantity] = useState("1");
    const [defaultMeal] = useState(() => meal ?? mealForNow());

    const serving = food.servings.find((s) => s.id === servingId);
    const qty = Number(quantity);
    const totals = serving && qty > 0 ? scale(serving, qty) : null;

    const step = (delta: number) => {
        const next = Math.round(Math.min(100, Math.max(0.25, (Number.isFinite(qty) ? qty : 1) + delta)) * 100) / 100;
        setQuantity(String(next));
    };

    if (!food.servings.length) {
        return <p className="card text-sm text-muted">FatSecret has no serving data for {food.name}.</p>;
    }

    return (
        <form action={action} className="card animate-rise space-y-6 p-6">
            <div>
                {food.brand && <p className="eyebrow">{food.brand}</p>}
                <h2 className="font-display text-3xl leading-tight">{food.name}</h2>
            </div>

            <input type="hidden" name="foodId" value={food.id} />
            <input type="hidden" name="date" value={date} />

            {totals && (
                <div className="rounded-3xl bg-gradient-to-br from-accent-soft to-background p-5">
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="eyebrow">Calories</p>
                            <p className="font-display text-6xl leading-none tabular-nums text-accent-strong">
                                {round(totals.calories)}
                            </p>
                        </div>
                        <dl className="flex gap-4 text-right text-sm">
                            <Macro label="Protein" value={totals.protein} dot="bg-protein" />
                            <Macro label="Carbs" value={totals.carbs} dot="bg-carbs" />
                            <Macro label="Fat" value={totals.fat} dot="bg-fat" />
                        </dl>
                    </div>
                    <dl className="mt-4 grid grid-cols-4 gap-2 border-t border-line pt-3 text-center text-xs">
                        <Mini label="Fiber" value={`${round(totals.fiber)}g`} />
                        <Mini label="Sugar" value={`${round(totals.sugar)}g`} />
                        <Mini label="Sat. fat" value={`${round(totals.saturatedFat)}g`} />
                        <Mini label="Sodium" value={`${round(totals.sodium)}mg`} />
                    </dl>
                </div>
            )}

            <label className="block">
                <span className="eyebrow mb-2 block">Serving size</span>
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

            <div>
                <span className="eyebrow mb-2 block" id="qty-label">
                    Servings
                </span>
                <div className="flex items-center gap-3">
                    <button type="button" className="icon-btn size-12" onClick={() => step(-0.5)} aria-label="Fewer">
                        <MinusIcon />
                    </button>
                    <input
                        name="quantity"
                        aria-labelledby="qty-label"
                        className="field text-center font-display text-3xl!"
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        max="100"
                        step="any"
                        required
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                    />
                    <button type="button" className="icon-btn size-12" onClick={() => step(0.5)} aria-label="More">
                        <PlusIcon />
                    </button>
                </div>
            </div>

            <fieldset>
                <legend className="eyebrow mb-2">Meal</legend>
                <div className="grid grid-cols-4 gap-1 rounded-full bg-background p-1">
                    {MEALS.map((m) => (
                        <label
                            key={m}
                            className="cursor-pointer rounded-full py-2 text-center text-sm capitalize text-muted transition-colors has-checked:bg-surface has-checked:font-semibold has-checked:text-accent-strong has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-accent"
                        >
                            <input
                                type="radio"
                                name="meal"
                                value={m}
                                defaultChecked={m === defaultMeal}
                                className="sr-only"
                            />
                            {m}
                        </label>
                    ))}
                </div>
            </fieldset>

            <p className="text-xs text-muted">
                Nutrition info from fatsecret can differ from your package. Check the label for the most accurate
                numbers.
            </p>

            {state.error && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
                    {state.error}
                </p>
            )}

            <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1" disabled={pending}>
                    {pending ? "Adding…" : "Add to my day"}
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

function Macro({ label, value, dot }: { label: string; value: number; dot: string }) {
    return (
        <div>
            <dt className="flex items-center justify-end gap-1 text-[0.625rem] font-semibold uppercase tracking-wider text-muted">
                <span className={`size-1.5 rounded-full ${dot}`} aria-hidden />
                {label}
            </dt>
            <dd className="font-semibold tabular-nums">{round(value)}g</dd>
        </div>
    );
}

function Mini({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
        </div>
    );
}
