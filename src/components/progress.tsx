import { round } from "@/lib/nutrition";

type Props = {
    label: string;
    value: number;
    goal: number;
    unit?: string;
    color: string; // a Tailwind bg-* class
};

/** A slim labelled bar showing progress toward a daily goal. */
export function Progress({ label, value, goal, unit = "g", color }: Props) {
    const pct = goal > 0 ? Math.min(100, (value / goal) * 100) : 0;
    const over = goal > 0 && value > goal;

    return (
        <div>
            <div className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${color}`} aria-hidden />
                <span className="eyebrow">{label}</span>
            </div>
            <p className="mt-1 text-sm tabular-nums">
                <span className={`font-semibold ${over ? "text-danger" : ""}`}>{round(value)}</span>
                <span className="text-muted">
                    {" "}
                    / {goal}
                    {unit}
                </span>
            </p>
            <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-accent-soft"
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-valuenow={round(value)}
            >
                <div
                    className={`h-full rounded-full transition-[width] duration-700 ease-out ${over ? "bg-danger" : color}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}
