import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = "https://www.worldwidegreeter.com";
const OUTPUT_PATH = path.resolve(__dirname, "../../public/sitemap.xml");

const publicRoutes = [
  { path: "/", changefreq: "weekly", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.8 },
  { path: "/blog", changefreq: "weekly", priority: 0.8 },
  { path: "/contact", changefreq: "monthly", priority: 0.7 },
  { path: "/careers", changefreq: "weekly", priority: 0.7 },
  { path: "/corporateTravel", changefreq: "monthly", priority: 0.7 },
  { path: "/concierge-application", changefreq: "monthly", priority: 0.6 },
  { path: "/CarServicePartner", changefreq: "monthly", priority: 0.6 },
  { path: "/PrivacyPolicy", changefreq: "yearly", priority: 0.3 },
  { path: "/services/Arrival", changefreq: "monthly", priority: 0.8 },
  { path: "/services/Departure", changefreq: "monthly", priority: 0.8 },
  { path: "/services/FlightConnection", changefreq: "monthly", priority: 0.8 },
  { path: "/services/FastTrack", changefreq: "monthly", priority: 0.8 },
  { path: "/services/VIPLounge", changefreq: "monthly", priority: 0.8 },
  { path: "/services/GroundTransportation", changefreq: "monthly", priority: 0.8 },
  { path: "/services/GroundTransportation/our-partners", changefreq: "monthly", priority: 0.6 },
  { path: "/services/CurbsideCoordination", changefreq: "monthly", priority: 0.8 },
  { path: "/services/AccessibleServices", changefreq: "monthly", priority: 0.8 },
];

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateSitemap() {
  const origin = BASE_URL.replace(/\/+$/, "");
  const today = new Date().toISOString().split("T")[0];

  const urls = publicRoutes
    .map((route) => {
      const loc = `${origin}${route.path}`;
      return [
        "  <url>",
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${route.changefreq}</changefreq>`,
        `    <priority>${route.priority.toFixed(1)}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    urls,
    `</urlset>`,
    "",
  ].join("\n");

  fs.writeFileSync(OUTPUT_PATH, xml, "utf-8");
  console.log(`Sitemap written to ${OUTPUT_PATH}`);
}

generateSitemap();
