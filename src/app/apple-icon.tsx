import { ImageResponse } from "next/og";

// Home-screen icon for iPhone ("Add to Home Screen")
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#fbf5f3",
                }}
            >
                <svg width="120" height="120" viewBox="0 0 32 32">
                    <g fill="#d0668a">
                        <ellipse cx="16" cy="9" rx="5" ry="7" opacity="0.9" />
                        <ellipse cx="16" cy="23" rx="5" ry="7" opacity="0.9" />
                        <ellipse cx="9" cy="16" rx="7" ry="5" opacity="0.7" fill="#a68bd8" />
                        <ellipse cx="23" cy="16" rx="7" ry="5" opacity="0.7" fill="#a68bd8" />
                    </g>
                    <circle cx="16" cy="16" r="3" fill="#fbf5f3" />
                </svg>
            </div>
        ),
        size,
    );
}
