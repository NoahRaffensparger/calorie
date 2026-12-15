import { round } from "@/lib/nutrition";

type Props = {
    label: string;
    value: number;
    goal: number;
    unit?: string;
    color: string; // a Tailwind bg-* class
};

/** A labelled bar showing progress toward a daily goal. */
export function Progress({ label, value, goal, unit = "g", color }: Props) {
    const pct = goal > 0 ? Math.min(100, (value / goal) * 100) : 0;
    const over = goal > 0 && value > goal;

    return (
        <div>
            <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className={over ? "text-danger" : "text-muted"}>
                    {round(value)} / {goal} {unit}
                </span>
            </div>
            <div
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-valuenow={round(value)}
            >
                <div className={`h-full rounded-full ${over ? "bg-danger" : color}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}
