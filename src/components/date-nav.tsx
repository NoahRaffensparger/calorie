import Link from "next/link";
import { addDays, formatDay } from "@/lib/dates";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

function greeting(date: string, today: string) {
    if (date === today) return "Today";
    if (date === addDays(today, -1)) return "Yesterday";
    return formatDay(date).split(", ")[0]; // weekday
}

/** ‹ Today › — step through days of the log. */
export function DateNav({ date, today }: { date: string; today: string }) {
    const next = addDays(date, 1);

    return (
        <div className="flex items-center justify-between">
            <div>
                <p className="eyebrow">{formatDay(date)}</p>
                <h1 className="font-display text-4xl italic leading-tight">{greeting(date, today)}</h1>
                {date !== today && (
                    <Link href="/" className="text-xs font-medium text-accent-strong underline underline-offset-4">
                        Back to today
                    </Link>
                )}
            </div>
            <div className="flex gap-2">
                <Link href={`/?date=${addDays(date, -1)}`} className="icon-btn" aria-label="Previous day">
                    <ChevronLeftIcon />
                </Link>
                {next > today ? (
                    <span className="icon-btn opacity-40" aria-hidden>
                        <ChevronRightIcon />
                    </span>
                ) : (
                    <Link href={`/?date=${next}`} className="icon-btn" aria-label="Next day">
                        <ChevronRightIcon />
                    </Link>
                )}
            </div>
        </div>
    );
}
