import "server-only";
import { cacheLife } from "next/cache";
import type { Food, FoodSummary, Serving } from "@/lib/nutrition";

// FatSecret Platform API (OAuth 2.0, client credentials). Server-only: the secret
// never reaches the browser, and requests must come from an IP on your key's allowlist.
//
// Method names live here so they're easy to change. Run `npm run fatsecret:check`
// to see which ones your key can call.
const METHODS = {
    search: "foods.search", // Basic
    get: "food.get.v4", // full servings + nutrients
    barcode: "food.find_id_for_barcode.v3", // Premier / Premier Free only (scope "barcode")
};

const TOKEN_URL = "https://oauth.fatsecret.com/connect/token";
const API_URL = "https://platform.fatsecret.com/rest/server.api";
const SCOPE = process.env.FATSECRET_SCOPE ?? "basic";

export const barcodeEnabled = SCOPE.split(/\s+/).includes("barcode");

/** A FatSecret error, e.g. code 211 "No food item detected" or 14 "Missing scope".
 *  Code -1 is ours: the app's own daily call budget is used up. */
export class FatSecretError extends Error {
    constructor(public code: number, message: string) {
        super(message);
    }
}

// ---------------------------------------------------------------- token

let token: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
    // reuse until a minute before expiry (tokens last 24h)
    if (token && Date.now() < token.expiresAt - 60_000) return token.value;

    const id = process.env.FATSECRET_CLIENT_ID;
    const secret = process.env.FATSECRET_CLIENT_SECRET;
    if (!id || !secret) throw new Error("FATSECRET_CLIENT_ID / FATSECRET_CLIENT_SECRET are not set in .env.local");

    const res = await fetch(TOKEN_URL, {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "client_credentials", scope: SCOPE }),
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`FatSecret token request failed (${res.status}) — check keys and your IP allowlist`);

    const json = (await res.json()) as { access_token: string; expires_in: number };
    token = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
    return token.value;
}

// ---------------------------------------------------------------- daily budget
// FatSecret's terms (1.4) cap the app at 5,000 calls a day. Only real calls count;
// cached results don't reach here. Kept in memory, which is accurate because the
// app runs as one server process. Stops a little early to leave a safety margin.

const DAILY_BUDGET = Number(process.env.FATSECRET_DAILY_BUDGET ?? 4800);
const usage = { day: "", calls: 0 };

function spendCall() {
    const today = new Date().toISOString().slice(0, 10); // UTC day
    if (usage.day !== today) Object.assign(usage, { day: today, calls: 0 });
    if (usage.calls >= DAILY_BUDGET) throw new FatSecretError(-1, "Daily FatSecret call budget reached");
    usage.calls++;
}

// ---------------------------------------------------------------- request

async function call<T>(method: string, params: Record<string, string>): Promise<T> {
    spendCall();
    const res = await fetch(API_URL, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${await getToken()}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ method, format: "json", ...params }),
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`FatSecret ${method} failed (${res.status})`);

    const json = await res.json();
    // FatSecret reports API errors as HTTP 200 with an `error` object
    if (json?.error) throw new FatSecretError(Number(json.error.code), json.error.message);
    return json as T;
}

// ---------------------------------------------------------------- normalizing
// FatSecret sends numbers as strings, and a list with one item as a bare object.

const list = <T>(value: T | T[] | undefined): T[] => (value === undefined ? [] : Array.isArray(value) ? value : [value]);
const num = (value: unknown) => (value === undefined || value === "" ? undefined : Number(value));

type RawServing = Record<string, string | undefined>;
type RawFood = {
    food_id: string;
    food_name: string;
    brand_name?: string;
    food_description?: string;
    servings?: { serving: RawServing | RawServing[] };
};

function toServing(s: RawServing): Serving {
    return {
        id: String(s.serving_id),
        description: s.serving_description ?? "1 serving",
        metricAmount: num(s.metric_serving_amount),
        metricUnit: s.metric_serving_unit,
        calories: num(s.calories) ?? 0,
        protein: num(s.protein) ?? 0,
        carbs: num(s.carbohydrate) ?? 0,
        fat: num(s.fat) ?? 0,
        fiber: num(s.fiber),
        sugar: num(s.sugar),
        sodium: num(s.sodium),
        saturatedFat: num(s.saturated_fat),
    };
}

function toFood(f: RawFood): Food {
    return {
        id: String(f.food_id),
        name: f.food_name,
        brand: f.brand_name,
        servings: list(f.servings?.serving).map(toServing),
    };
}

// ---------------------------------------------------------------- public API
// Results are cached on the server for under 24 hours, per FatSecret's terms
// (only food_id and serving_id may be stored longer). Repeat lookups — like
// re-rendering today's log — don't use up API calls.

const UNDER_A_DAY = { stale: 300, revalidate: 3600, expire: 60 * 60 * 23 };

export async function searchFoods(query: string, page = 0): Promise<{ foods: FoodSummary[]; total: number }> {
    "use cache";
    cacheLife(UNDER_A_DAY);

    const json = await call<{ foods?: { food?: RawFood | RawFood[]; total_results?: string } }>(METHODS.search, {
        search_expression: query,
        page_number: String(page),
        max_results: "20",
    });

    return {
        total: num(json.foods?.total_results) ?? 0,
        foods: list(json.foods?.food).map((f) => ({
            id: String(f.food_id),
            name: f.food_name,
            brand: f.brand_name,
            description: f.food_description ?? "",
        })),
    };
}

export async function getFood(foodId: string): Promise<Food> {
    "use cache";
    cacheLife(UNDER_A_DAY);

    const json = await call<{ food: RawFood }>(METHODS.get, { food_id: foodId });
    return toFood(json.food);
}

/** Look up a GTIN-13 barcode. Returns null when FatSecret doesn't know the product. */
export async function findFoodByBarcode(gtin13: string): Promise<Food | null> {
    "use cache";
    cacheLife(UNDER_A_DAY);

    try {
        const json = await call<{ food?: RawFood; food_id?: { value: string } }>(METHODS.barcode, { barcode: gtin13 });
        if (json.food) return toFood(json.food);
        // older method versions return only the id
        const id = json.food_id?.value;
        return id && id !== "0" ? getFood(id) : null;
    } catch (error) {
        if (error instanceof FatSecretError && error.code === 211) return null; // "No food item detected"
        throw error;
    }
}
