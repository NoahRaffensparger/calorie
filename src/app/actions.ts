"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { getFood } from "@/lib/fatsecret";
import { isIsoDate } from "@/lib/dates";
import { MEALS, type Meal } from "@/lib/nutrition";

export type FormState = { error?: string; message?: string };

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

// ---------------------------------------------------------------- auth

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
        email: text(form, "email"),
        password: String(form.get("password") ?? ""),
    });
    if (error) return { error: "That email and password don't match an account." };
    redirect("/");
}

export async function signUp(_prev: FormState, form: FormData): Promise<FormState> {
    const password = String(form.get("password") ?? "");
    if (password.length < 8) return { error: "Use a password of at least 8 characters." };

    const origin = (await headers()).get("origin") ?? "";
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
        email: text(form, "email"),
        password,
        options: { emailRedirectTo: `${origin}/auth/confirm` },
    });
    if (error) return { error: error.message };

    // email confirmation on (Supabase default): no session until they click the link
    if (!data.session) return { message: "Check your email for a link to confirm your account." };
    redirect("/");
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
}

// ---------------------------------------------------------------- food log

export async function addEntry(_prev: FormState, form: FormData): Promise<FormState> {
    const user = await requireUser();

    const foodId = text(form, "foodId");
    const servingId = text(form, "servingId");
    const quantity = Number(form.get("quantity"));
    const meal = text(form, "meal") as Meal;
    const date = text(form, "date");

    if (!/^\d{1,12}$/.test(foodId)) return { error: "Pick a food first." };
    if (!MEALS.includes(meal)) return { error: "Pick a meal." };
    if (!isIsoDate(date)) return { error: "Invalid date." };
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100) {
        return { error: "Servings must be between 0 and 100." };
    }

    // make sure the serving really belongs to this food (cached lookup, no extra API call)
    const food = await getFood(foodId).catch(() => null);
    if (!food?.servings.some((s) => s.id === servingId)) return { error: "That serving isn't available." };

    const supabase = await createClient();
    const { error } = await supabase.from("food_entries").insert({
        user_id: user.id,
        food_id: foodId,
        serving_id: servingId,
        quantity: Math.round(quantity * 100) / 100,
        meal,
        eaten_on: date,
    });
    if (error) return { error: "Couldn't save that entry. Try again." };

    redirect(`/?date=${date}`);
}

export async function deleteEntry(form: FormData) {
    await requireUser();
    const supabase = await createClient();
    // row-level security limits this to the signed-in user's own entries
    await supabase.from("food_entries").delete().eq("id", text(form, "id"));
    refresh();
}

// ---------------------------------------------------------------- goals

export async function updateGoals(_prev: FormState, form: FormData): Promise<FormState> {
    const user = await requireUser();
    const goal = (key: string, min: number, max: number) => {
        const n = Number(form.get(key));
        return Number.isInteger(n) && n >= min && n <= max ? n : null;
    };

    const goals = {
        calorie_goal: goal("calories", 500, 10000),
        protein_goal: goal("protein", 0, 1000),
        carbs_goal: goal("carbs", 0, 2000),
        fat_goal: goal("fat", 0, 1000),
    };
    if (Object.values(goals).some((v) => v === null)) {
        return { error: "Use whole numbers: calories 500–10,000, macros 0–1,000 g (carbs up to 2,000 g)." };
    }

    const supabase = await createClient();
    const { error } = await supabase
        .from("profiles")
        .update({ ...goals, updated_at: new Date().toISOString() })
        .eq("id", user.id);
    if (error) return { error: "Couldn't save your goals. Try again." };

    refresh();
    return { message: "Goals saved." };
}
