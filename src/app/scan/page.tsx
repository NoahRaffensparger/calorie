import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getToday } from "@/lib/log";
import { isIsoDate } from "@/lib/dates";
import { barcodeEnabled } from "@/lib/fatsecret";
import { MEALS, type Meal } from "@/lib/nutrition";
import { Scanner } from "@/components/scanner";

export const metadata: Metadata = { title: "Scan barcode" };

export default function ScanPage({ searchParams }: PageProps<"/scan">) {
    return (
        <div className="space-y-5">
            <div>
                <p className="eyebrow">Add to your day</p>
                <h1 className="font-display text-4xl italic leading-tight">Scan a barcode</h1>
            </div>
            {!barcodeEnabled && (
                <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-strong">
                    Barcode lookup turns on once your FatSecret key has Premier Free access (set{" "}
                    <code>FATSECRET_SCOPE=&quot;premier barcode&quot;</code>).
                </p>
            )}
            <Suspense fallback={<div className="aspect-[4/5] animate-pulse rounded-[2rem] bg-accent-soft" />}>
                <ScanForDate searchParams={searchParams} />
            </Suspense>
        </div>
    );
}

async function ScanForDate({ searchParams }: Pick<PageProps<"/scan">, "searchParams">) {
    await requireUser();
    const [{ date, meal }, today] = await Promise.all([searchParams, getToday()]);
    return (
        <Scanner
            date={typeof date === "string" && isIsoDate(date) && date <= today ? date : today}
            meal={MEALS.includes(meal as Meal) ? (meal as Meal) : undefined}
        />
    );
}
