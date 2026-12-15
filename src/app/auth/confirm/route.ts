import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// The link in Supabase's confirmation email lands here. Handles both the default
// template (?code=…) and the token-hash template (?token_hash=…&type=email).
export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const supabase = await createClient();

    const code = params.get("code");
    const tokenHash = params.get("token_hash");
    const type = params.get("type") as EmailOtpType | null;

    const { error } = code
        ? await supabase.auth.exchangeCodeForSession(code)
        : tokenHash && type
          ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
          : { error: new Error("missing token") };

    const url = request.nextUrl.clone();
    url.search = "";
    url.pathname = error ? "/login" : "/";
    if (error) url.searchParams.set("error", "confirm");
    return NextResponse.redirect(url);
}
