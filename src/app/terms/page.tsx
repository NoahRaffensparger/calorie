import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
    return (
        <LegalPage title="Terms of Use" updated={SITE.termsUpdated}>
            <p>
                These terms cover your use of {SITE.name} (&quot;the app&quot;). By creating an account or using the
                app, you agree to them.
            </p>

            <section className="space-y-2">
                <h2>Food data from fatsecret</h2>
                <p>
                    Food names and nutrition information in the app come from the fatsecret Platform API.{" "}
                    <strong>
                        By using the app, you also agree to be bound by the{" "}
                        <a href={SITE.fatsecretTermsUrl} target="_blank" rel="noopener noreferrer">
                            fatsecret Platform API Terms of Use
                        </a>
                        .
                    </strong>
                </p>
                <p>
                    Nutrition data may contain errors and may differ from the product you have, since ingredients,
                    recipes and packaging change. For the most accurate information, check the nutrition label on the
                    package.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Not medical advice</h2>
                <p>
                    The app is a tracking tool. It does not provide diet, nutrition or health advice, guidance or
                    diagnosis. Nothing in the app should be interpreted as a substitute for medical physician
                    consultation, evaluation or treatment. Talk to a doctor or registered dietitian before making
                    changes to your diet, especially if you have a medical condition, are pregnant, or have a history of
                    disordered eating.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Your account</h2>
                <ul>
                    <li>Keep your password private. You&apos;re responsible for activity on your account.</li>
                    <li>Use the app for your own personal tracking.</li>
                    <li>
                        Don&apos;t use bots, scripts or other automated tools to search, copy or collect data from the
                        app.
                    </li>
                    <li>Don&apos;t try to break, overload or get around the app&apos;s limits or security.</li>
                </ul>
                <p>We may suspend accounts that break these rules.</p>
            </section>

            <section className="space-y-2">
                <h2>Availability</h2>
                <p>
                    The app is provided &quot;as is&quot;, without warranties of any kind. It may be unavailable at
                    times, and features (including food search and barcode lookup) may change or stop working. Daily
                    limits on food lookups apply. To the extent the law allows, we aren&apos;t liable for losses that
                    come from using the app or relying on its data.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Your data</h2>
                <p>
                    See the <Link href="/privacy">Privacy Policy</Link> for what we collect and how to delete it.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Changes</h2>
                <p>
                    We may update these terms. The date at the top shows the latest version. Continuing to use the app
                    after a change means you accept it.
                </p>
            </section>

            <section className="space-y-2">
                <h2>Contact</h2>
                <p>
                    Questions? Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
                </p>
            </section>
        </LegalPage>
    );
}
