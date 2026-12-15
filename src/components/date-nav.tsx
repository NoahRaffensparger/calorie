import Link from "next/link";
import { addDays, formatDay } from "@/lib/dates";

/** ‹ Mon, Dec 14 › — step through days of the log. */
export function DateNav({ date, today }: { date: string; today: string }) {
    const isToday = date === today;
    const next = addDays(date, 1);

    return (
        <div className="flex items-center justify-between">
            <Link href={`/?date=${addDays(date, -1)}`} className="btn-ghost px-3" aria-label="Previous day">
                ‹
            </Link>
            <div className="text-center">
                <h1 className="text-lg font-semibold">{isToday ? "Today" : formatDay(date)}</h1>
                {isToday ? (
                    <p className="text-xs text-muted">{formatDay(date)}</p>
                ) : (
                    <Link href="/" className="text-xs text-accent underline">
                        Back to today
                    </Link>
                )}
            </div>
            {next > today ? (
                <span className="btn-ghost invisible px-3" aria-hidden>
                    ›
                </span>
            ) : (
                <Link href={`/?date=${next}`} className="btn-ghost px-3" aria-label="Next day">
                    ›
                </Link>
            )}
        </div>
    );
}
