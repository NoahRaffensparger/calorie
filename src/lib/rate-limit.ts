import "server-only";

// Per-user request limits for the food API routes, so one person can't use up
// the app's shared FatSecret quota (terms 1.4 and 1.7(iv)). In memory, which is
// accurate because the app runs as a single server process.

const WINDOW_MS = 5 * 60_000;
const LIMITS = { search: 60, food: 60, barcode: 30 } as const; // requests per 5 minutes

const hits = new Map<string, number[]>();

/** Records a request and returns false if this user is over the limit for `kind`. */
export function allow(userId: string, kind: keyof typeof LIMITS): boolean {
    const key = `${kind}:${userId}`;
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= LIMITS[kind]) {
        hits.set(key, recent);
        return false;
    }
    recent.push(now);
    hits.set(key, recent);

    // occasional cleanup so the map doesn't grow forever
    if (hits.size > 5000) {
        for (const [k, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
    return true;
}
