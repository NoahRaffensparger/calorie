"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { FoodPicker } from "@/components/food-picker";
import type { Food, Meal } from "@/lib/nutrition";

// grocery barcodes only — fewer formats means faster, more reliable decoding
const FORMATS = [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E];

type Status =
    | { kind: "scanning" }
    | { kind: "looking-up"; code: string }
    | { kind: "found"; food: Food }
    | { kind: "error"; message: string };

/** Camera barcode scanner → FatSecret lookup → FoodPicker. Falls back to typing the number. */
export function Scanner({ date, meal }: { date: string; meal?: Meal }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [status, setStatus] = useState<Status>({ kind: "scanning" });
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [manual, setManual] = useState("");

    async function lookUp(code: string, format?: string) {
        setStatus({ kind: "looking-up", code });
        const qs = format ? `?format=${format}` : "";
        const res = await fetch(`/api/foods/barcode/${encodeURIComponent(code)}${qs}`).catch(() => null);
        const body = await res?.json().catch(() => ({}));
        if (res?.ok) setStatus({ kind: "found", food: body as Food });
        else setStatus({ kind: "error", message: body?.error ?? "Couldn't look that barcode up." });
    }

    const scanning = status.kind === "scanning";

    // run the camera only while we're waiting for a code
    useEffect(() => {
        if (!scanning || !videoRef.current) return;

        let controls: IScannerControls | undefined;
        let stopped = false;
        const hints = new Map([[DecodeHintType.POSSIBLE_FORMATS, FORMATS]]);
        const reader = new BrowserMultiFormatReader(hints);

        reader
            .decodeFromConstraints(
                { video: { facingMode: { ideal: "environment" } }, audio: false },
                videoRef.current,
                (result, _error, ctl) => {
                    if (!result || stopped) return;
                    stopped = true;
                    ctl.stop();
                    navigator.vibrate?.(50);
                    lookUp(result.getText(), BarcodeFormat[result.getBarcodeFormat()]);
                },
            )
            .then((ctl) => {
                controls = ctl;
                if (stopped) ctl.stop();
            })
            .catch((e: Error) => {
                setCameraError(
                    e.name === "NotAllowedError"
                        ? "Camera access was blocked. Allow it in your browser settings, or type the barcode below."
                        : "No camera available here (it needs HTTPS on phones). Type the barcode below instead.",
                );
            });

        return () => {
            stopped = true;
            controls?.stop();
        };
    }, [scanning]);

    if (status.kind === "found") {
        return (
            <FoodPicker food={status.food} date={date} meal={meal} onCancel={() => setStatus({ kind: "scanning" })} />
        );
    }

    return (
        <div className="space-y-5">
            {!cameraError && scanning && (
                <div className="relative overflow-hidden rounded-[2rem] bg-black shadow-[0_24px_50px_-24px_rgb(var(--glow)/0.8)]">
                    <video ref={videoRef} className="aspect-[4/5] w-full object-cover" muted playsInline />
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(0_0_0/0.55))]" />
                    <div className="pointer-events-none absolute inset-x-10 top-1/2 h-36 -translate-y-1/2">
                        {/* soft corner brackets */}
                        <span className="absolute left-0 top-0 size-8 rounded-tl-2xl border-l-[3px] border-t-[3px] border-white/90" />
                        <span className="absolute right-0 top-0 size-8 rounded-tr-2xl border-r-[3px] border-t-[3px] border-white/90" />
                        <span className="absolute bottom-0 left-0 size-8 rounded-bl-2xl border-b-[3px] border-l-[3px] border-white/90" />
                        <span className="absolute bottom-0 right-0 size-8 rounded-br-2xl border-b-[3px] border-r-[3px] border-white/90" />
                        <span className="absolute inset-x-4 top-1/2 h-0.5 animate-scan rounded-full bg-accent shadow-[0_0_16px_4px_rgb(var(--glow)/0.7)]" />
                    </div>
                    <p className="absolute inset-x-0 bottom-5 text-center font-display text-xl italic text-white">
                        Hold steady over the barcode
                    </p>
                </div>
            )}

            {cameraError && <p className="card text-sm text-muted">{cameraError}</p>}

            {status.kind === "looking-up" && (
                <div className="card flex items-center gap-3">
                    <span className="size-5 animate-spin rounded-full border-2 border-accent-soft border-t-accent" />
                    <p className="text-sm text-muted">Looking up {status.code}…</p>
                </div>
            )}

            {status.kind === "error" && (
                <div className="card space-y-4 text-center">
                    <p className="font-display text-2xl italic">Hmm, not quite</p>
                    <p className="text-sm text-muted" role="alert">
                        {status.message}
                    </p>
                    <button type="button" className="btn-ghost w-full" onClick={() => setStatus({ kind: "scanning" })}>
                        Scan again
                    </button>
                </div>
            )}

            <form
                className="flex gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    const code = manual.replace(/\D/g, "");
                    if (code) lookUp(code);
                }}
            >
                <input
                    className="field rounded-full bg-surface"
                    inputMode="numeric"
                    placeholder="Or type the barcode number"
                    aria-label="Barcode number"
                    value={manual}
                    onChange={(e) => setManual(e.target.value)}
                />
                <button type="submit" className="btn-primary shrink-0" disabled={status.kind === "looking-up"}>
                    Look up
                </button>
            </form>
        </div>
    );
}
