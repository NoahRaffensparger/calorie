import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getFood } from "@/lib/fatsecret";
import { TZ_COOKIE, todayIn } from "@/lib/dates";
import { scale, type Meal, type Nutrients } from "@/lib/nutrition";
import type { CurrentUser } from "@/lib/auth";

export type Goals = { calorieGoal: number; proteinGoal: number; carbsGoal: number; fatGoal: number };

export type LogEntry = {
    id: string;
    meal: Meal;
    quantity: number;
    foodName: string;
    brand?: string;
    servingDescription: string;
    nutrients: Nutrients | null; // null if FatSecret no longer has this food/serving
};

const DEFAULT_GOALS: Goals = { calorieGoal: 2000, proteinGoal: 150, carbsGoal: 200, fatGoal: 65 };

/** "Today" for this visitor, using the time zone their browser reported (see TimezoneSync). */
export async function getToday(): Promise<string> {
    const tz = (await cookies()).get(TZ_COOKIE)?.value ?? "UTC";
    return todayIn(tz);
}

export async function getGoals(user: CurrentUser): Promise<Goals> {
    const supabase = await createClient();
    const { data } = await supabase
        .from("profiles")
        .select("calorie_goal, protein_goal, carbs_goal, fat_goal")
        .eq("id", user.id)
        .maybeSingle();
    if (!data) return DEFAULT_GOALS;
    return {
        calorieGoal: data.calorie_goal,
        proteinGoal: data.protein_goal,
        carbsGoal: data.carbs_goal,
        fatGoal: data.fat_goal,
    };
}

/** A day's log, with names and nutrients filled in from FatSecret (cached under 24h). */
export async function getEntries(user: CurrentUser, date: string): Promise<LogEntry[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("food_entries")
        .select("id, meal, food_id, serving_id, quantity")
        .eq("user_id", user.id)
        .eq("eaten_on", date)
        .order("created_at");
    if (error) throw error;

    // one lookup per distinct food, in parallel
    const ids = [...new Set(data.map((row) => row.food_id as string))];
    const foods = new Map(
        await Promise.all(ids.map(async (id) => [id, await getFood(id).catch(() => null)] as const)),
    );

    return data.map((row) => {
        const food = foods.get(row.food_id);
        const serving = food?.servings.find((s) => s.id === row.serving_id);
        const quantity = Number(row.quantity);
        return {
            id: row.id,
            meal: row.meal as Meal,
            quantity,
            foodName: food?.name ?? "Unavailable food",
            brand: food?.brand,
            servingDescription: serving?.description ?? "",
            nutrients: serving ? scale(serving, quantity) : null,
        };
    });
}
