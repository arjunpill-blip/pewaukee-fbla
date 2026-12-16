/* Icons: Lucide (ISC licence), inlined at build time so the site loads no icon font. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const dir = require.resolve("lucide-static/package.json").replace(/package\.json$/, "icons/");
const cache = new Map<string, string>();

function inner(name: string) {
  if (!cache.has(name)) {
    const svg = readFileSync(dir + name + ".svg", "utf8");
    cache.set(name, svg.slice(svg.indexOf(">", svg.indexOf("<svg")) + 1, svg.lastIndexOf("</svg>")).trim());
  }
  return cache.get(name)!;
}

const custom: Record<string, string> = {
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
};

export function Icon({ name, size = 24, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: custom[name] ?? inner(name) }}
    />
  );
}

/** FBLA career clusters. An unknown cluster (e.g. a new one added in the Sheet) gets the briefcase. */
const CLUSTER_ICONS: Record<string, string> = {
  "Agriculture": "sprout",
  "Arts, Entertainment & Design": "palette",
  "Career Ready Practice": "badge-check",
  "Digital Technology": "cpu",
  "Education": "graduation-cap",
  "Financial Services": "landmark",
  "Healthcare & Human Services": "heart-pulse",
  "Hospitality, Events & Tourism": "plane",
  "Management & Entrepreneurship": "building-2",
  "Marketing & Sales": "megaphone",
  "Public Service & Safety": "scale",
  "Supply Chain & Transportation": "truck",
  "FBLA": "star",
};
export const clusterIcon = (c: string) => CLUSTER_ICONS[c] ?? "briefcase";

export const workshopIcon: Record<string, string> = {
  "LinkedIn headshots": "camera",
  "Cookie decorating": "cookie",
  "Public speaking": "mic",
  "Leadership games": "puzzle",
  "Business card design": "id-card",
  "Personal finance": "piggy-bank",
  "Mock job interviews": "handshake",
  "Social media": "share-2",
  Excel: "sheet",
  PowerPoint: "presentation",
  "Google Workspace": "cloud",
  "Digital portfolios": "folder-open",
  "Resume writing": "file-text",
  "College application tips": "graduation-cap",
  "Networking and communication": "users",
  "Business etiquette and dress": "shirt",
};

export const trackIcon: Record<string, string> = {
  "Leadership workshops": "ship-wheel",
  "Business skills workshops": "briefcase",
  "Technology workshops": "lightbulb",
  "Career prep workshops": "graduation-cap",
};
