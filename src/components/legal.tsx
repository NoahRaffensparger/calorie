import type { ReactNode } from "react";

/** Shared layout for the Terms and Privacy pages. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
    return (
        <article className="card space-y-5 p-6 text-sm leading-relaxed [&_a]:text-accent-strong [&_a]:underline [&_a]:underline-offset-2 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
            <header>
                <p className="eyebrow">Last updated {updated}</p>
                <h1 className="font-display text-4xl italic leading-tight">{title}</h1>
            </header>
            {children}
        </article>
    );
}
