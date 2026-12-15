import { Suspense } from "react";
import Link from "next/link";
import { deleteEntry } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { getEntries, getGoals, getToday, type LogEntry } from "@/lib/log";
import { isIsoDate } from "@/lib/dates";
import { MEALS, round, sum, type Meal } from "@/lib/nutrition";
import { CalorieRing } from "@/components/calorie-ring";
import { DateNav } from "@/components/date-nav";
import { Progress } from "@/components/progress";
import { CloseIcon, PlusIcon, ScanIcon, SearchIcon } from "@/components/icons";

const MEAL_EMOJI: Record<Meal, string> = { breakfast: "☀️", lunch: "🌷", dinner: "🌙", snack: "🍓" };

export default function Home({ searchParams }: PageProps<"/">) {
    return (
        <Suspense fallback={<DashboardSkeleton />}>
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

            <section className="card space-y-6 p-6" aria-label="Daily totals">
                <div className="flex flex-col items-center gap-5 min-[400px]:flex-row min-[400px]:gap-6">
                    <CalorieRing eaten={totals.calories} goal={goals.calorieGoal} />
                    <div className="text-center min-[400px]:text-left">
                        <p className="eyebrow">{remaining < 0 ? "Over by" : "Remaining"}</p>
                        <p
                            className={`font-display text-6xl leading-none tabular-nums ${remaining < 0 ? "text-danger" : "text-accent-strong"}`}
                        >
                            {Math.abs(remaining).toLocaleString("en-US")}
                        </p>
                        <p className="mt-1 text-sm text-muted">calories {remaining < 0 ? "over your goal" : "to go"}</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <Progress label="Protein" value={totals.protein} goal={goals.proteinGoal} color="bg-protein" />
                    <Progress label="Carbs" value={totals.carbs} goal={goals.carbsGoal} color="bg-carbs" />
                    <Progress label="Fat" value={totals.fat} goal={goals.fatGoal} color="bg-fat" />
                </div>

                <dl className="grid grid-cols-4 gap-2 rounded-2xl bg-background p-3 text-center">
                    <Extra label="Fiber" value={`${round(totals.fiber)}g`} />
                    <Extra label="Sugar" value={`${round(totals.sugar)}g`} />
                    <Extra label="Sat. fat" value={`${round(totals.saturatedFat)}g`} />
                    <Extra label="Sodium" value={`${round(totals.sodium)}mg`} />
                </dl>
            </section>

            <div className="grid grid-cols-2 gap-3">
                <Link href={`/add?date=${date}`} className="btn-primary">
                    <SearchIcon /> Search food
                </Link>
                <Link href={`/scan?date=${date}`} className="btn-ghost">
                    <ScanIcon /> Scan
                </Link>
            </div>

            <div className="space-y-4">
                {MEALS.map((meal) => (
                    <MealSection
                        key={meal}
                        meal={meal}
                        date={date}
                        entries={entries.filter((e) => e.meal === meal)}
                    />
                ))}
            </div>
        </div>
    );
}

function Extra({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium tabular-nums">{value}</dd>
        </div>
    );
}

function MealSection({ meal, date, entries }: { meal: Meal; date: string; entries: LogEntry[] }) {
    const calories = round(sum(entries.flatMap((e) => (e.nutrients ? [e.nutrients] : []))).calories);

    return (
        <section aria-labelledby={`meal-${meal}`} className="card p-0">
            <div className="flex items-center gap-3 px-5 pb-3 pt-4">
                <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-lg" aria-hidden>
                    {MEAL_EMOJI[meal]}
                </span>
                <div className="flex-1">
                    <h2 id={`meal-${meal}`} className="font-display text-2xl capitalize leading-tight">
                        {meal}
                    </h2>
                    <p className="text-xs text-muted tabular-nums">
                        {calories ? `${calories.toLocaleString("en-US")} kcal` : "Nothing yet"}
                    </p>
                </div>
                <Link
                    href={`/add?date=${date}&meal=${meal}`}
                    className="icon-btn text-accent-strong"
                    aria-label={`Add to ${meal}`}
                >
                    <PlusIcon />
                </Link>
            </div>

            {entries.length > 0 && (
                <ul className="divide-y divide-line border-t border-line">
                    {entries.map((entry) => (
                        <li key={entry.id} className="group flex items-center gap-3 px-5 py-3">
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium">
                                    {entry.foodName}
                                    {entry.brand && <span className="font-normal text-muted"> · {entry.brand}</span>}
                                </p>
                                <p className="truncate text-xs text-muted">
                                    {entry.quantity} × {entry.servingDescription || "serving"}
                                    {entry.nutrients && (
                                        <>
                                            {" · "}
                                            <span className="text-protein">P {round(entry.nutrients.protein)}</span>{" "}
                                            <span className="text-carbs">C {round(entry.nutrients.carbs)}</span>{" "}
                                            <span className="text-fat">F {round(entry.nutrients.fat)}</span>
                                        </>
                                    )}
                                </p>
                            </div>
                            <span className="font-display text-xl tabular-nums">
                                {entry.nutrients ? round(entry.nutrients.calories) : "—"}
                            </span>
                            <form action={deleteEntry}>
                                <input type="hidden" name="id" value={entry.id} />
                                <button
                                    type="submit"
                                    className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-danger"
                                    aria-label={`Remove ${entry.foodName}`}
                                >
                                    <CloseIcon width={16} height={16} />
                                </button>
                            </form>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function DashboardSkeleton() {
    return (
        <div className="space-y-6" aria-busy aria-label="Loading your log">
            <div className="h-16 w-40 animate-pulse rounded-2xl bg-accent-soft" />
            <div className="card h-80 animate-pulse" />
            <div className="card h-20 animate-pulse" />
            <div className="card h-20 animate-pulse" />
        </div>
    );
}
