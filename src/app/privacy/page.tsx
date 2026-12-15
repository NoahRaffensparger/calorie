import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
    return (
        <LegalPage title="Privacy Policy" updated={SITE.termsUpdated}>
            <p>This explains what {SITE.name} stores about you, why, and how to remove it.</p>

            <section className="space-y-2">
                <h2>What we store</h2>
                <ul>
                    <li>
                        <strong>Your account:</strong> your email address and password. Passwords are stored hashed by
                        our authentication provider; we never see them.
                    </li>
                    <li>
                        <strong>Your food log:</strong> for each entry, a fatsecret food ID, serving ID, number of
                        servings, meal and date. Food names and nutrition aren&apos;t stored; they&apos;re looked up
                        from fatsecret when you view your log.
                    </li>
                    <li>
                        <strong>Your goals:</strong> the calorie and macro targets you set.
                    </li>
                    <li>
                        <strong>Cookies:</strong> a sign-in cookie that keeps you logged in, and a cookie with your time
                        zone so &quot;today&quot; matches your clock. No advertising or tracking cookies.
                    </li>
                </ul>
            </section>

            <section className="space-y-2">
                <h2>How it&apos;s used</h2>
                <p>
                    Only to run the app for you: signing you in, showing your log and totals, and sending account emails
                    such as sign-up confirmation. We don&apos;t sell your data, share it with advertisers, or use it for
                    marketing.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Who else handles it</h2>
                <ul>
                    <li>
                        <strong>Supabase</strong> hosts the database and handles sign-in.
                    </li>
                    <li>
                        <strong>fatsecret</strong> receives the food searches and barcodes you look up, sent from our
                        server. Your email and identity are not sent to fatsecret.
                    </li>
                    <li>
                        <strong>Our hosting provider</strong> runs the server the app lives on.
                    </li>
                    <li>
                        <strong>An email provider</strong> delivers account emails.
                    </li>
                </ul>
            </section>

            <section className="space-y-2">
                <h2>Security</h2>
                <p>
                    Your log is protected so that only your account can read or change it, and all traffic is
                    encrypted over HTTPS. Barcode scanning uses your camera only in your browser; no images are
                    uploaded or saved.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Deleting your data</h2>
                <p>
                    You can delete any log entry yourself at any time. To delete your whole account and everything
                    linked to it, email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> from the
                    address you signed up with, and we&apos;ll remove it.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Changes</h2>
                <p>If this policy changes, the date at the top will change too.</p>
            </section>
        </LegalPage>
    );
}
