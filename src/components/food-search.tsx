"use client";

import { useEffect, useState } from "react";
import { FoodPicker } from "@/components/food-picker";
import { SearchIcon } from "@/components/icons";
import type { Food, FoodSummary, Meal } from "@/lib/nutrition";

type Results = { foods: FoodSummary[]; total: number };

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(url, { signal });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
    return body as T;
}

/** Pull "Per 1 cup" and the calories out of FatSecret's one-line summary. */
function summarize(description: string) {
    const match = description.match(/^Per (.+?) - Calories: ([\d.]+)kcal/i);
    return match ? { portion: match[1], calories: Math.round(Number(match[2])) } : null;
}

/** Search FatSecret by name, pick a result, then log it with FoodPicker. */
export function FoodSearch({ date, meal }: { date: string; meal?: Meal }) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<Results | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [food, setFood] = useState<Food | null>(null);

    // debounced search as you type
    useEffect(() => {
        const q = query.trim();
        if (q.length < 2) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setLoading(true);
            setError(null);
            try {
                setResults(await getJson<Results>(`/api/foods/search?q=${encodeURIComponent(q)}`, controller.signal));
            } catch (e) {
                if (!controller.signal.aborted) setError((e as Error).message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 350);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    async function choose(id: string) {
        setError(null);
        setLoading(true);
        try {
            setFood(await getJson<Food>(`/api/foods/${id}`));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    }

    if (food) return <FoodPicker food={food} date={date} meal={meal} onCancel={() => setFood(null)} />;

    const hasQuery = query.trim().length >= 2;

    return (
        <div className="space-y-4">
            <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                    type="search"
                    className="field rounded-full bg-surface py-3.5 pl-12 shadow-[0_10px_30px_-18px_rgb(var(--glow)/0.5)]"
                    placeholder="Greek yogurt, matcha latte, avocado toast…"
                    aria-label="Search foods"
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            {error && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
                    {error}
                </p>
            )}

            {loading && !results?.foods.length && (
                <ul className="card space-y-4" aria-label="Searching">
                    {[0, 1, 2, 3].map((i) => (
                        <li key={i} className="space-y-2">
                            <div className="h-4 w-2/3 animate-pulse rounded-full bg-accent-soft" />
                            <div className="h-3 w-1/3 animate-pulse rounded-full bg-accent-soft/70" />
                        </li>
                    ))}
                </ul>
            )}

            {!hasQuery && !food && (
                <div className="py-10 text-center">
                    <p className="font-display text-3xl italic">What are we having?</p>
                    <p className="mt-1 text-sm text-muted">Search for a food or a brand.</p>
                </div>
            )}

            {hasQuery &&
                results &&
                (results.foods.length ? (
                    <ul className={`card divide-y divide-line p-0 transition-opacity ${loading ? "opacity-60" : ""}`}>
                        {results.foods.map((f) => {
                            const s = summarize(f.description);
                            return (
                                <li key={f.id}>
                                    <button
                                        type="button"
                                        onClick={() => choose(f.id)}
                                        className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors first:rounded-t-[1.75rem] last:rounded-b-[1.75rem] hover:bg-accent-soft/50"
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-medium">{f.name}</span>
                                            <span className="block truncate text-xs text-muted">
                                                {[f.brand, s ? `per ${s.portion}` : f.description]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </span>
                                        </span>
                                        {s && (
                                            <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold tabular-nums text-accent-strong">
                                                {s.calories} kcal
                                            </span>
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    !loading && (
                        <p className="py-8 text-center text-sm text-muted">No foods matched “{query.trim()}”.</p>
                    )
                ))}
        </div>
    );
}
