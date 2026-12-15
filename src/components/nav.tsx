"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, ScanIcon, SearchIcon, SparkleIcon } from "@/components/icons";

const NAV = [
    { href: "/", label: "Today", Icon: HomeIcon },
    { href: "/add", label: "Search", Icon: SearchIcon },
    { href: "/scan", label: "Scan", Icon: ScanIcon },
    { href: "/settings", label: "Goals", Icon: SparkleIcon },
];

/** Pill links in the header on wider screens; a floating tab bar on phones. */
export function Nav() {
    const pathname = usePathname();
    if (pathname.startsWith("/login")) return null;

    const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

    return (
        <>
            <ul className="hidden gap-1 rounded-full border border-line bg-surface/80 p-1 text-sm shadow-sm sm:flex">
                {NAV.map(({ href, label }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            aria-current={isActive(href) ? "page" : undefined}
                            className="block rounded-full px-4 py-1.5 text-muted transition-colors hover:text-foreground aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-strong"
                        >
                            {label}
                        </Link>
                    </li>
                ))}
            </ul>

            <nav
                aria-label="Main"
                className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 sm:hidden"
            >
                <ul className="mx-auto flex max-w-sm justify-around rounded-full border border-line bg-surface/85 p-1.5 shadow-[0_18px_40px_-18px_rgb(var(--glow)/0.55)] backdrop-blur-xl">
                    {NAV.map(({ href, label, Icon }) => (
                        <li key={href} className="flex-1">
                            <Link
                                href={href}
                                aria-current={isActive(href) ? "page" : undefined}
                                className="flex flex-col items-center gap-0.5 rounded-full py-2 text-[0.6875rem] font-medium text-muted transition-colors aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-strong"
                            >
                                <Icon />
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </>
    );
}
