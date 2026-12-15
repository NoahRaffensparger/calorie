import type { NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { barcodeEnabled, findFoodByBarcode } from "@/lib/fatsecret";
import { toGtin13 } from "@/lib/barcode";
import { apiError, json, tooManyRequests, unauthorized } from "@/lib/api";
import { allow } from "@/lib/rate-limit";

// GET /api/foods/barcode/049000028911?format=UPC_A → the product's food, or 404
export async function GET(request: NextRequest, ctx: RouteContext<"/api/foods/barcode/[code]">) {
    const user = await getUser();
    if (!user) return unauthorized();
    if (!allow(user.id, "barcode")) return tooManyRequests();

    if (!barcodeEnabled) {
        return json(
            { error: "Barcode lookup needs a FatSecret Premier Free key. Search by name for now." },
            403,
        );
    }

    const { code } = await ctx.params;
    const gtin = toGtin13(code, request.nextUrl.searchParams.get("format") ?? undefined);
    if (!gtin) return json({ error: "That doesn't look like a valid product barcode." }, 400);

    try {
        const food = await findFoodByBarcode(gtin);
        if (!food) return json({ error: "This product isn't in the database yet. Try searching by name." }, 404);
        return json(food);
    } catch (error) {
        return apiError(error);
    }
}
