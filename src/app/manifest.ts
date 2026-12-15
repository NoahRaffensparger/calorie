import type { MetadataRoute } from "next";

// Lets people install the app to their home screen and open it full-screen.
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Calorie Tracker",
        short_name: "Calories",
        description: "Track calories and nutrition. Search foods or scan a barcode to log what you eat.",
        start_url: "/",
        display: "standalone",
        background_color: "#fbf5f3",
        theme_color: "#fbf5f3",
        icons: [
            { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
            { src: "/apple-icon", sizes: "180x180", type: "image/png" },
        ],
    };
}
