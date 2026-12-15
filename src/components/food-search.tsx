"use client";

import { useEffect, useState } from "react";
import { FoodPicker } from "@/components/food-picker";
import type { Food, FoodSummary } from "@/lib/nutrition";

type Results = { foods: FoodSummary[]; total: number };

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(url, { signal });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
    return body as T;
}

/** Search FatSecret by name, pick a result, then log it with FoodPicker. */
export function FoodSearch({ date }: { date: string }) {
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

    if (food) return <FoodPicker food={food} date={date} onCancel={() => setFood(null)} />;

    const showResults = query.trim().length >= 2 && results;

    return (
        <div className="space-y-4">
            <input
                type="search"
                className="field"
                placeholder="Search foods, e.g. greek yogurt"
                aria-label="Search foods"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />

            {loading && <p className="text-sm text-muted">Searching…</p>}
            {error && (
                <p className="text-sm text-danger" role="alert">
                    {error}
                </p>
            )}

            {showResults &&
                (results.foods.length ? (
                    <ul className="card divide-y divide-line p-0">
                        {results.foods.map((f) => (
                            <li key={f.id}>
                                <button
                                    type="button"
                                    onClick={() => choose(f.id)}
                                    className="block w-full px-4 py-3 text-left hover:bg-background"
                                >
                                    <span className="block font-medium">
                                        {f.name}
                                        {f.brand && <span className="font-normal text-muted"> · {f.brand}</span>}
                                    </span>
                                    <span className="block text-xs text-muted">{f.description}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    !loading && <p className="text-sm text-muted">No foods matched “{query.trim()}”.</p>
                ))}
        </div>
    );
}
