import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "IGNITE Club GEC Jamui — IGNITE Technical & Innovation Club",
    short_name: "IGNITE GEC Jamui",
    description:
      "Official student technical and innovation club of Government Engineering College, Jamui. Ignite ideas. Build the future.",
    start_url: "/",
    display: "standalone",
    background_color: "#050814",
    theme_color: "#06b6d4",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
