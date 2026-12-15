import type { SVGProps } from "react";

// Small line icons, drawn on a 24px grid and colored by currentColor.
const base = (props: SVGProps<SVGSVGElement>) => ({
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
});

export const HomeIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
    </svg>
);

export const SearchIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.2-4.2" />
    </svg>
);

export const ScanIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
        <path d="M8 9v6M11 9v6M14 9v6M17 9v6" />
    </svg>
);

export const SparkleIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5Z" />
        <path d="M18.5 15.5c.25 1.5 1 2.25 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.25 2.25-1 2.5-2.5Z" />
    </svg>
);

export const PlusIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="M12 5v14M5 12h14" />
    </svg>
);

export const MinusIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="M5 12h14" />
    </svg>
);

export const CloseIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="m7 7 10 10M17 7 7 17" />
    </svg>
);

export const ChevronLeftIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="m14.5 6-6 6 6 6" />
    </svg>
);

export const ChevronRightIcon = (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}>
        <path d="m9.5 6 6 6-6 6" />
    </svg>
);

/** The app's little mark: a blossom of four petals. */
export const Logo = (p: SVGProps<SVGSVGElement>) => (
    <svg width={26} height={26} viewBox="0 0 32 32" aria-hidden {...p}>
        <defs>
            <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="var(--accent)" />
                <stop offset="1" stopColor="var(--protein)" />
            </linearGradient>
        </defs>
        <g fill="url(#logo-g)">
            <ellipse cx="16" cy="9" rx="5" ry="7" opacity=".9" />
            <ellipse cx="16" cy="23" rx="5" ry="7" opacity=".9" />
            <ellipse cx="9" cy="16" rx="7" ry="5" opacity=".75" />
            <ellipse cx="23" cy="16" rx="7" ry="5" opacity=".75" />
        </g>
        <circle cx="16" cy="16" r="3" fill="var(--surface)" />
    </svg>
);
