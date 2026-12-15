import { round } from "@/lib/nutrition";

/** A soft gradient ring showing calories eaten against the goal. */
export function CalorieRing({ eaten, goal }: { eaten: number; goal: number }) {
    const size = 172;
    const stroke = 14;
    const r = (size - stroke) / 2;
    const circumference = 2 * Math.PI * r;
    const pct = goal > 0 ? Math.min(1, eaten / goal) : 0;
    const over = goal > 0 && eaten > goal;

    return (
        <div className="relative grid size-[172px] shrink-0 place-items-center">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
                <defs>
                    <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="var(--protein)" />
                        <stop offset="0.55" stopColor="var(--accent)" />
                        <stop offset="1" stopColor="var(--carbs)" />
                    </linearGradient>
                </defs>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent-soft)" strokeWidth={stroke} />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={over ? "var(--danger)" : "url(#ring-g)"}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - pct)}
                    className="transition-[stroke-dashoffset] duration-700 ease-out"
                />
            </svg>
            <div className="absolute text-center" role="img" aria-label={`${round(eaten)} of ${goal} calories eaten`}>
                <p className="font-display text-5xl leading-none tabular-nums">{round(eaten).toLocaleString("en-US")}</p>
                <p className="eyebrow mt-1.5">of {goal.toLocaleString("en-US")} kcal</p>
            </div>
        </div>
    );
}
