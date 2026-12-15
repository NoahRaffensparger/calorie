import type { NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { getFood } from "@/lib/fatsecret";
import { apiError, json, unauthorized } from "@/lib/api";

// GET /api/foods/33691 → full food with every serving's nutrients
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/foods/[id]">) {
    if (!(await getUser())) return unauthorized();

    const { id } = await ctx.params;
    if (!/^\d{1,12}$/.test(id)) return json({ error: "Invalid food id." }, 400);

    try {
        return json(await getFood(id));
    } catch (error) {
        return apiError(error);
    }
}
