import Link from "next/link";

export default function NotFound() {
    return (
        <div className="py-16 text-center">
            <p className="eyebrow">404</p>
            <h1 className="mt-2 font-display text-4xl italic">This page doesn&apos;t exist</h1>
            <p className="mt-2 text-sm text-muted">The link may be old, or the address has a typo.</p>
            <Link href="/" className="btn-primary mt-6">
                Back to today
            </Link>
        </div>
    );
}
