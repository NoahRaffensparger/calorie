import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Runs before every page: refreshes the Supabase session cookie and sends
// logged-out visitors to /login. Server code still checks auth itself (src/lib/auth.ts).
const PUBLIC_PATHS = ["/login", "/auth", "/terms", "/privacy"];

export async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet, headers) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                    response = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                    // keeps CDNs from caching a response that carries someone's session
                    Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
                },
            },
        },
    );

    // validates the session (and refreshes it if expired) — must run before any redirect
    const { data } = await supabase.auth.getClaims();
    const signedIn = Boolean(data?.claims);
    const { pathname } = request.nextUrl;
    const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

    if (!signedIn && !isPublic && !pathname.startsWith("/api")) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.search = "";
        return NextResponse.redirect(url);
    }

    if (signedIn && pathname === "/login") {
        const url = request.nextUrl.clone();
        url.pathname = "/";
        return NextResponse.redirect(url);
    }

    return response;
}

export const config = {
    // skip static files, image optimization, and the public metadata files (icons, manifest, robots)
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
