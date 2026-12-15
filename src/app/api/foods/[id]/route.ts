import type { NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { getFood } from "@/lib/fatsecret";
import { apiError, json, tooManyRequests, unauthorized } from "@/lib/api";
import { allow } from "@/lib/rate-limit";

// GET /api/foods/33691 → full food with every serving's nutrients
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/foods/[id]">) {
    const user = await getUser();
    if (!user) return unauthorized();
    if (!allow(user.id, "food")) return tooManyRequests();

    const { id } = await ctx.params;
    if (!/^\d{1,12}$/.test(id)) return json({ error: "Invalid food id." }, 400);

    try {
        return json(await getFood(id));
    } catch (error) {
        return apiError(error);
    }
}
