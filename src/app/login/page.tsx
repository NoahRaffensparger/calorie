import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
    return (
        <div className="mx-auto max-w-sm space-y-6 pt-8">
            <div className="text-center">
                <h1 className="text-2xl font-semibold">Track what you eat</h1>
                <p className="mt-1 text-sm text-muted">Search foods or scan a barcode, and see your calories and macros add up.</p>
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
        <p className="card text-sm text-danger" role="alert">
            That confirmation link is invalid or has expired. Sign in, or sign up again for a new link.
        </p>
    );
}
