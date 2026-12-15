// Checks what your FatSecret key can do: npm run fatsecret:check
// Reads FATSECRET_CLIENT_ID / FATSECRET_CLIENT_SECRET / FATSECRET_SCOPE from .env.local.
// Run it from a machine whose public IP is on your FatSecret allowlist.

const { FATSECRET_CLIENT_ID: id, FATSECRET_CLIENT_SECRET: secret, FATSECRET_SCOPE: scope = "basic" } = process.env;
if (!id || !secret) {
    console.error("Set FATSECRET_CLIENT_ID and FATSECRET_CLIENT_SECRET in .env.local first.");
    process.exit(1);
}

const tokenRes = await fetch("https://oauth.fatsecret.com/connect/token", {
    method: "POST",
    headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials", scope }),
});
const token = await tokenRes.json();
if (!tokenRes.ok) {
    console.error(`✗ token (scope "${scope}"):`, token);
    process.exit(1);
}
console.log(`✓ token (scope "${scope}")`);

async function check(label, params) {
    const res = await fetch("https://platform.fatsecret.com/rest/server.api", {
        method: "POST",
        headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ ...params, format: "json" }),
    });
    const body = await res.json().catch(() => ({}));
    if (body.error) console.log(`✗ ${label}: ${body.error.code} ${body.error.message}`);
    else console.log(`✓ ${label}`);
    return body;
}

const search = await check("foods.search", { method: "foods.search", search_expression: "banana", max_results: "1" });
const first = [search.foods?.food].flat()[0]?.food_id ?? "35755";
await check("food.get.v4", { method: "food.get.v4", food_id: first });
await check("food.find_id_for_barcode.v3 (needs Premier Free)", {
    method: "food.find_id_for_barcode.v3",
    barcode: "0049000028911",
});

console.log("\nError 21 = this IP isn't on your allowlist. Error 14 = the key lacks that scope.");
