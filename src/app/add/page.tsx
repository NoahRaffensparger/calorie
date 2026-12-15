import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getToday } from "@/lib/log";
import { isIsoDate } from "@/lib/dates";
import { FoodSearch } from "@/components/food-search";

export const metadata: Metadata = { title: "Add food" };

export default function AddPage({ searchParams }: PageProps<"/add">) {
    return (
        <div className="space-y-4">
            <h1 className="text-lg font-semibold">Add food</h1>
            <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
                <Search searchParams={searchParams} />
            </Suspense>
        </div>
    );
}

async function Search({ searchParams }: Pick<PageProps<"/add">, "searchParams">) {
    await requireUser();
    const [{ date }, today] = await Promise.all([searchParams, getToday()]);
    return <FoodSearch date={typeof date === "string" && isIsoDate(date) && date <= today ? date : today} />;
}
