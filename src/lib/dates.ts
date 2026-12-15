// Calendar dates as "YYYY-MM-DD" strings — no time zones to trip over.

export const isIsoDate = (value: unknown): value is string =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

/** Today's date in a given IANA time zone (falls back to UTC for an unknown zone). */
export function todayIn(timeZone: string): string {
    try {
        return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
    } catch {
        return new Date().toISOString().slice(0, 10);
    }
}

/** Move a date by whole days. */
export function addDays(date: string, days: number): string {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

/** "Mon, Dec 14" */
export const formatDay = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        timeZone: "UTC",
        weekday: "short",
        month: "short",
        day: "numeric",
    });

export const TZ_COOKIE = "tz";
