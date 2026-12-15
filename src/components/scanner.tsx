"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { FoodPicker } from "@/components/food-picker";
import type { Food } from "@/lib/nutrition";

// grocery barcodes only — fewer formats means faster, more reliable decoding
const FORMATS = [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E];

type Status =
    | { kind: "scanning" }
    | { kind: "looking-up"; code: string }
    | { kind: "found"; food: Food }
    | { kind: "error"; message: string };

/** Camera barcode scanner → FatSecret lookup → FoodPicker. Falls back to typing the number. */
export function Scanner({ date }: { date: string }) {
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
        return <FoodPicker food={status.food} date={date} onCancel={() => setStatus({ kind: "scanning" })} />;
    }

    return (
        <div className="space-y-4">
            {!cameraError && scanning && (
                <div className="relative overflow-hidden rounded-2xl bg-black">
                    <video ref={videoRef} className="aspect-[4/3] w-full object-cover" muted playsInline />
                    <div className="pointer-events-none absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-xl border-2 border-white/80" />
                    <p className="absolute inset-x-0 bottom-3 text-center text-sm text-white/90">
                        Point at a barcode
                    </p>
                </div>
            )}

            {cameraError && <p className="card text-sm text-muted">{cameraError}</p>}

            {status.kind === "looking-up" && <p className="text-sm text-muted">Looking up {status.code}…</p>}

            {status.kind === "error" && (
                <div className="card space-y-3">
                    <p className="text-sm text-danger" role="alert">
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
                    className="field"
                    inputMode="numeric"
                    placeholder="Or type the barcode number"
                    aria-label="Barcode number"
                    value={manual}
                    onChange={(e) => setManual(e.target.value)}
                />
                <button type="submit" className="btn-primary" disabled={status.kind === "looking-up"}>
                    Look up
                </button>
            </form>
        </div>
    );
}
