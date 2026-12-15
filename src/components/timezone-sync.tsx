"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TZ_COOKIE } from "@/lib/dates";

/**
 * Tells the server which time zone this browser is in, so "today" means the
 * visitor's today rather than the server's. Refreshes once if it changed.
 */
export function TimezoneSync() {
    const router = useRouter();

    useEffect(() => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const current = document.cookie.match(new RegExp(`(?:^|; )${TZ_COOKIE}=([^;]*)`))?.[1];
        if (!tz || decodeURIComponent(current ?? "") === tz) return;

        document.cookie = `${TZ_COOKIE}=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
    }, [router]);

    return null;
}
