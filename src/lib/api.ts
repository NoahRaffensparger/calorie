import "server-only";
import { FatSecretError } from "@/lib/fatsecret";

// shared JSON responses for the /api/foods route handlers

export const json = (data: unknown, status = 200) => Response.json(data, { status });

export const unauthorized = () => json({ error: "Sign in to search foods." }, 401);

export function apiError(error: unknown) {
    console.error(error);
    if (error instanceof FatSecretError && error.code === 14) {
        return json({ error: "This FatSecret key doesn't have access to that feature." }, 403);
    }
    return json({ error: "The food database didn't respond. Try again in a moment." }, 502);
}
