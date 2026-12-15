import { Suspense } from "react";
import Link from "next/link";
import { deleteEntry } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { getEntries, getGoals, getToday, type LogEntry } from "@/lib/log";
import { isIsoDate } from "@/lib/dates";
import { MEALS, round, sum } from "@/lib/nutrition";
import { DateNav } from "@/components/date-nav";
import { Progress } from "@/components/progress";

export default function Home({ searchParams }: PageProps<"/">) {
    return (
        <Suspense fallback={<p className="text-sm text-muted">Loading your log…</p>}>
            <Dashboard searchParams={searchParams} />
        </Suspense>
    );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
    const user = await requireUser();
    const [{ date: rawDate }, today] = await Promise.all([searchParams, getToday()]);
    const requested = typeof rawDate === "string" && isIsoDate(rawDate) ? rawDate : today;
    const date = requested > today ? today : requested;

    const [entries, goals] = await Promise.all([getEntries(user, date), getGoals(user)]);
    const totals = sum(entries.flatMap((e) => (e.nutrients ? [e.nutrients] : [])));
    const remaining = goals.calorieGoal - round(totals.calories);

    return (
        <div className="space-y-6">
            <DateNav date={date} today={today} />

            <section className="card space-y-4" aria-label="Daily totals">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-4xl font-semibold tabular-nums">{round(totals.calories)}</p>
                        <p className="text-sm text-muted">of {goals.calorieGoal} kcal</p>
                    </div>
                    <p className={`text-right text-sm ${remaining < 0 ? "text-danger" : "text-muted"}`}>
                        <span className="block text-lg font-semibold tabular-nums">{Math.abs(remaining)}</span>
                        {remaining < 0 ? "over" : "left"}
                    </p>
                </div>
                <Progress label="Calories" value={totals.calories} goal={goals.calorieGoal} unit="kcal" color="bg-accent" />
                <Progress label="Protein" value={totals.protein} goal={goals.proteinGoal} color="bg-protein" />
                <Progress label="Carbs" value={totals.carbs} goal={goals.carbsGoal} color="bg-carbs" />
                <Progress label="Fat" value={totals.fat} goal={goals.fatGoal} color="bg-fat" />
                <dl className="grid grid-cols-4 gap-2 border-t border-line pt-3 text-center text-xs text-muted">
                    <Extra label="Fiber" value={`${round(totals.fiber)} g`} />
                    <Extra label="Sugar" value={`${round(totals.sugar)} g`} />
                    <Extra label="Sat. fat" value={`${round(totals.saturatedFat)} g`} />
                    <Extra label="Sodium" value={`${round(totals.sodium)} mg`} />
                </dl>
            </section>

            <div className="grid grid-cols-2 gap-3">
                <Link href={`/add?date=${date}`} className="btn-primary">
                    + Search food
                </Link>
                <Link href={`/scan?date=${date}`} className="btn-ghost">
                    Scan barcode
                </Link>
            </div>

            {MEALS.map((meal) => (
                <MealSection key={meal} meal={meal} entries={entries.filter((e) => e.meal === meal)} />
            ))}
        </div>
    );
}

function Extra({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt>{label}</dt>
            <dd className="text-sm text-foreground tabular-nums">{value}</dd>
        </div>
    );
}

function MealSection({ meal, entries }: { meal: string; entries: LogEntry[] }) {
    const calories = round(sum(entries.flatMap((e) => (e.nutrients ? [e.nutrients] : []))).calories);

    return (
        <section aria-labelledby={`meal-${meal}`}>
            <div className="mb-2 flex items-baseline justify-between">
                <h2 id={`meal-${meal}`} className="font-semibold capitalize">
                    {meal}
                </h2>
                <span className="text-sm text-muted tabular-nums">{calories} kcal</span>
            </div>
            {entries.length ? (
                <ul className="card divide-y divide-line p-0">
                    {entries.map((entry) => (
                        <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">
                                    {entry.foodName}
                                    {entry.brand && <span className="font-normal text-muted"> · {entry.brand}</span>}
                                </p>
                                <p className="text-xs text-muted">
                                    {entry.quantity} × {entry.servingDescription || "serving"}
                                    {entry.nutrients &&
                                        ` · P ${round(entry.nutrients.protein)}g · C ${round(entry.nutrients.carbs)}g · F ${round(entry.nutrients.fat)}g`}
                                </p>
                            </div>
                            <span className="text-sm tabular-nums">
                                {entry.nutrients ? round(entry.nutrients.calories) : "—"}
                            </span>
                            <form action={deleteEntry}>
                                <input type="hidden" name="id" value={entry.id} />
                                <button
                                    type="submit"
                                    className="rounded-md px-2 py-1 text-muted hover:text-danger"
                                    aria-label={`Remove ${entry.foodName}`}
                                >
                                    ×
                                </button>
                            </form>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-xl border border-dashed border-line px-4 py-3 text-sm text-muted">Nothing logged.</p>
            )}
        </section>
    );
}
