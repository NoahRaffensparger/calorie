// Shared nutrition types and math — safe to import on the server and in the browser.

export const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;
export type Meal = (typeof MEALS)[number];

export type Nutrients = {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber?: number;
    sugar?: number;
    sodium?: number; // mg
    saturatedFat?: number;
};

export type Serving = Nutrients & {
    id: string;
    description: string; // e.g. "1 cup" or "100 g"
    metricAmount?: number;
    metricUnit?: string;
};

export type Food = {
    id: string;
    name: string;
    brand?: string;
    servings: Serving[];
};

/** A search hit: FatSecret's search gives a one-line summary, not full servings. */
export type FoodSummary = {
    id: string;
    name: string;
    brand?: string;
    description: string; // e.g. "Per 1 cup - Calories: 120kcal | Fat: 2.00g | Carbs: 22.00g | Protein: 4.00g"
};

export const ZERO: Nutrients = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, saturatedFat: 0 };

const KEYS = Object.keys(ZERO) as (keyof Nutrients)[];

/** Nutrients for `quantity` servings. */
export function scale(serving: Nutrients, quantity: number): Nutrients {
    const out = { ...ZERO };
    for (const key of KEYS) out[key] = (serving[key] ?? 0) * quantity;
    return out;
}

/** Sum a list of nutrient totals. */
export function sum(items: Nutrients[]): Nutrients {
    const out = { ...ZERO };
    for (const item of items) for (const key of KEYS) out[key] = (out[key] ?? 0) + (item[key] ?? 0);
    return out;
}

export const round = (n: number | undefined) => Math.round(n ?? 0);
