import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string | null };

// Data Access Layer: every page, Server Action and Route Handler that touches
// user data calls one of these, close to the data — never rely on proxy.ts alone.

/** The signed-in user, or null. */
export async function getUser(): Promise<CurrentUser | null> {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (!claims?.sub) return null;
    return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}

/** The signed-in user; redirects to /login when there isn't one (pages and Server Actions). */
export async function requireUser(): Promise<CurrentUser> {
    const user = await getUser();
    if (!user) redirect("/login");
    return user;
}
