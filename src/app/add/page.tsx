import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getToday } from "@/lib/log";
import { isIsoDate } from "@/lib/dates";
import { MEALS, type Meal } from "@/lib/nutrition";
import { FoodSearch } from "@/components/food-search";

export const metadata: Metadata = { title: "Add food" };

export default function AddPage({ searchParams }: PageProps<"/add">) {
    return (
        <div className="space-y-5">
            <div>
                <p className="eyebrow">Add to your day</p>
                <h1 className="font-display text-4xl italic leading-tight">Find a food</h1>
            </div>
            <Suspense fallback={<div className="h-14 animate-pulse rounded-full bg-accent-soft" />}>
                <Search searchParams={searchParams} />
            </Suspense>
        </div>
    );
}

async function Search({ searchParams }: Pick<PageProps<"/add">, "searchParams">) {
    await requireUser();
    const [{ date, meal }, today] = await Promise.all([searchParams, getToday()]);
    return (
        <FoodSearch
            date={typeof date === "string" && isIsoDate(date) && date <= today ? date : today}
            meal={MEALS.includes(meal as Meal) ? (meal as Meal) : undefined}
        />
    );
}
