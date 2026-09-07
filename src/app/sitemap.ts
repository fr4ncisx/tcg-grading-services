import type { MetadataRoute } from "next";
import { certificates } from "@/lib/data/mocks";
import { SITE_URL } from "@/lib/data/site-config";

const BASE = SITE_URL;

const publicRoutes = [
  { path: "/", changeFrequency: "daily" as const, priority: 1.0 },
  { path: "/pricing", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/services", changeFrequency: "weekly" as const, priority: 0.9 },
  {
    path: "/services/scale",
    changeFrequency: "weekly" as const,
    priority: 0.8,
  },
  {
    path: "/services/process",
    changeFrequency: "weekly" as const,
    priority: 0.8,
  },
  {
    path: "/services/packaging",
    changeFrequency: "weekly" as const,
    priority: 0.8,
  },
  { path: "/verify", changeFrequency: "daily" as const, priority: 0.9 },
  { path: "/population", changeFrequency: "daily" as const, priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly" as const, priority: 0.6 },
  {
    path: "/grading-policy",
    changeFrequency: "monthly" as const,
    priority: 0.5,
  },
  { path: "/terms", changeFrequency: "monthly" as const, priority: 0.5 },
  {
    path: "/privacy-policy",
    changeFrequency: "monthly" as const,
    priority: 0.5,
  },
  { path: "/refunds", changeFrequency: "monthly" as const, priority: 0.5 },
  { path: "/login", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/signup", changeFrequency: "monthly" as const, priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: `${BASE}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const certificateEntries: MetadataRoute.Sitemap = certificates
    .filter((c) => c.isActive)
    .map((cert) => ({
      url: `${BASE}/report/${cert.number}`,
      lastModified: new Date(cert.issuedAt),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticEntries, ...certificateEntries];
}
