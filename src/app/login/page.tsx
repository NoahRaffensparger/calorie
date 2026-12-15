import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/icons";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
    return (
        <div className="mx-auto max-w-sm space-y-8 pt-6">
            <div className="text-center">
                <Logo width={56} height={56} className="mx-auto drop-shadow-[0_8px_16px_rgb(var(--glow)/0.45)]" />
                <h1 className="mt-5 font-display text-5xl leading-[1.05]">
                    Nourish yourself,
                    <br />
                    <em className="text-accent-strong">beautifully.</em>
                </h1>
                <p className="mx-auto mt-3 max-w-xs text-sm text-muted">
                    Search or scan what you eat and watch your calories and macros come together.
                </p>
            </div>
            <Suspense>
                <ConfirmError searchParams={searchParams} />
            </Suspense>
            <AuthForm />
        </div>
    );
}

async function ConfirmError({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
    const { error } = await searchParams;
    if (error !== "confirm") return null;
    return (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
            That confirmation link is invalid or has expired. Sign in, or sign up again for a new link.
        </p>
    );
}
