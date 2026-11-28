import type { NextConfig } from "next";

const OLD_PAGES = [
  "services", "book", "gallery", "team", "shades", "gift-cards", "offers", "about", "contact", "faq",
  "journal", "privacy", "article-gel-vs-polish", "article-acrylic-gelx-dip", "article-nail-shapes",
];

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Links to the old static site (e.g. /services.html) keep working.
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      ...OLD_PAGES.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true })),
    ];
  },
};

export default nextConfig;
