import type { NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { searchFoods } from "@/lib/fatsecret";
import { apiError, json, tooManyRequests, unauthorized } from "@/lib/api";
import { allow } from "@/lib/rate-limit";

// GET /api/foods/search?q=greek+yogurt&page=0
export async function GET(request: NextRequest) {
    const user = await getUser();
    if (!user) return unauthorized();
    if (!allow(user.id, "search")) return tooManyRequests();

    const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
    const page = Number(request.nextUrl.searchParams.get("page") ?? 0);
    if (q.length < 2 || q.length > 100) return json({ error: "Search for 2–100 characters." }, 400);
    if (!Number.isInteger(page) || page < 0 || page > 50) return json({ error: "Invalid page." }, 400);

    try {
        return json(await searchFoods(q.toLowerCase(), page));
    } catch (error) {
        return apiError(error);
    }
}
