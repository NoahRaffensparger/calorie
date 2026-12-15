import "server-only";
import { FatSecretError } from "@/lib/fatsecret";

// shared JSON responses for the /api/foods route handlers

export const json = (data: unknown, status = 200) => Response.json(data, { status });

export const unauthorized = () => json({ error: "Sign in to search foods." }, 401);

export const tooManyRequests = () =>
    json({ error: "You're going a bit fast. Wait a minute and try again." }, 429);

export function apiError(error: unknown) {
    if (error instanceof FatSecretError && error.code === -1) {
        return json({ error: "The food database has hit its limit for today. Try again tomorrow." }, 503);
    }
    console.error(error);
    if (error instanceof FatSecretError && error.code === 14) {
        return json({ error: "This FatSecret key doesn't have access to that feature." }, 403);
    }
    return json({ error: "The food database didn't respond. Try again in a moment." }, 502);
}
