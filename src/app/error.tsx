"use client"; // error boundaries must be Client Components

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="py-16 text-center">
            <p className="eyebrow">Something went wrong</p>
            <h1 className="mt-2 font-display text-4xl italic">That didn&apos;t load</h1>
            <p className="mt-2 text-sm text-muted">It&apos;s probably a hiccup on our end. Your log is safe.</p>
            <button type="button" onClick={() => retry()} className="btn-primary mt-6">
                Try again
            </button>
        </div>
    );
}
