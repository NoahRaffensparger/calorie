import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/icons";
import { Nav } from "@/components/nav";
import { TimezoneSync } from "@/components/timezone-sync";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({
    variable: "--font-display-serif",
    subsets: ["latin"],
    weight: "400",
    style: ["normal", "italic"],
});

export const metadata: Metadata = {
    title: { default: "Calorie Tracker", template: "%s | Calorie Tracker" },
    description: "Track calories and nutrition. Search foods or scan a barcode to log what you eat.",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#fbf5f3" },
        { media: "(prefers-color-scheme: dark)", color: "#1a1116" },
    ],
};

// FatSecret requires this exact, unmodified snippet wherever its data appears
// (and on a page reachable without signing in — the login page uses this layout too).
const FATSECRET_ATTRIBUTION = `<!-- Begin fatsecret Platform API HTML Attribution Snippet -->
<a href="https://platform.fatsecret.com">Powered by fatsecret Platform API</a>
<!-- End fatsecret Platform API HTML Attribution Snippet -->`;

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`}
        >
            <body className="flex min-h-full flex-col font-sans">
                <TimezoneSync />

                <header className="mx-auto flex w-full max-w-xl items-center justify-between px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
                    <Link href="/" className="flex items-center gap-2">
                        <Logo />
                        <span className="font-display text-2xl italic tracking-tight">Calorie Tracker</span>
                    </Link>
                    <Nav />
                </header>

                <main className="mx-auto w-full max-w-xl flex-1 animate-rise px-5 py-4">{children}</main>

                <footer className="mx-auto w-full max-w-xl px-5 pb-32 pt-6 text-center text-xs leading-relaxed text-muted sm:pb-10">
                    <div className="attribution" dangerouslySetInnerHTML={{ __html: FATSECRET_ATTRIBUTION }} />
                    <p className="mx-auto mt-2 max-w-sm">
                        For tracking only. This app doesn&apos;t provide diet, nutrition or health advice, and nothing
                        in it should be interpreted as a substitute for medical physician consultation, evaluation or
                        treatment.
                    </p>
                    <p className="mt-2 space-x-3">
                        <Link href="/terms" className="underline underline-offset-2">
                            Terms
                        </Link>
                        <Link href="/privacy" className="underline underline-offset-2">
                            Privacy
                        </Link>
                        <a
                            href="https://platform.fatsecret.com/terms"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2"
                        >
                            fatsecret API Terms
                        </a>
                    </p>
                </footer>
            </body>
        </html>
    );
}
