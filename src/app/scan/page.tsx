import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getToday } from "@/lib/log";
import { isIsoDate } from "@/lib/dates";
import { barcodeEnabled } from "@/lib/fatsecret";
import { Scanner } from "@/components/scanner";

export const metadata: Metadata = { title: "Scan barcode" };

export default function ScanPage({ searchParams }: PageProps<"/scan">) {
    return (
        <div className="space-y-4">
            <h1 className="text-lg font-semibold">Scan a barcode</h1>
            {!barcodeEnabled && (
                <p className="card text-sm text-muted">
                    Barcode lookup turns on once your FatSecret key has Premier Free access (set{" "}
                    <code>FATSECRET_SCOPE=&quot;premier barcode&quot;</code>). Until then, lookups will say so.
                </p>
            )}
            <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
                <ScanForDate searchParams={searchParams} />
            </Suspense>
        </div>
    );
}

async function ScanForDate({ searchParams }: Pick<PageProps<"/scan">, "searchParams">) {
    await requireUser();
    const [{ date }, today] = await Promise.all([searchParams, getToday()]);
    return <Scanner date={typeof date === "string" && isIsoDate(date) && date <= today ? date : today} />;
}
