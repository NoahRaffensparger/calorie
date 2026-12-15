import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { TimezoneSync } from "@/components/timezone-sync";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: { default: "Calorie Tracker", template: "%s | Calorie Tracker" },
    description: "Track calories and nutrition. Search foods or scan a barcode to log what you eat.",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#f6f7f5" },
        { media: "(prefers-color-scheme: dark)", color: "#111412" },
    ],
};

const NAV = [
    { href: "/", label: "Today" },
    { href: "/add", label: "Add" },
    { href: "/scan", label: "Scan" },
    { href: "/settings", label: "Goals" },
];

// FatSecret requires this exact, unmodified snippet wherever its data appears
// (and on a page reachable without signing in — the login page uses this layout too).
const FATSECRET_ATTRIBUTION = `<!-- Begin fatsecret Platform API HTML Attribution Snippet -->
<a href="https://platform.fatsecret.com">Powered by fatsecret Platform API</a>
<!-- End fatsecret Platform API HTML Attribution Snippet -->`;

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
            <body className="min-h-full flex flex-col font-sans">
                <TimezoneSync />

                <header className="sticky top-0 z-10 border-b border-line bg-background/90 backdrop-blur">
                    <nav className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
                        <Link href="/" className="font-semibold tracking-tight">
                            Calorie Tracker
                        </Link>
                        <ul className="flex gap-1 text-sm">
                            {NAV.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="rounded-md px-2.5 py-1.5 text-muted hover:bg-surface hover:text-foreground"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </header>

                <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">{children}</main>

                <footer className="mx-auto w-full max-w-xl px-4 pb-8 pt-4 text-center text-xs text-muted">
                    <div className="attribution" dangerouslySetInnerHTML={{ __html: FATSECRET_ATTRIBUTION }} />
                    <p className="mt-2">
                        For tracking only. This app doesn&apos;t give diet, nutrition or medical advice and isn&apos;t a
                        substitute for a healthcare professional.
                    </p>
                </footer>
            </body>
        </html>
    );
}
