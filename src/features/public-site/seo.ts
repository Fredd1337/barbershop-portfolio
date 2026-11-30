import type { Metadata } from "next";
import { business } from "./business";

const siteName = business.name;
const pages = {
  "/": {
    title: `${siteName} · Барбершоп у Харкові`,
    description: `Чоловічі та жіночі стрижки у Харкові. Послуги, ціни та онлайн-запис у ${siteName}.`,
  },
  "/services": {
    title: `Послуги та ціни | ${siteName}`,
    description:
      "Переглянь описи послуг барбершопу, ціни та тривалість перед записом.",
  },
  "/barbers": {
    title: `Майстри | ${siteName}`,
    description:
      "Познайомся з майстрами барбершопу й обери, до кого записатися.",
  },
  "/reviews": {
    title: `Відгуки клієнтів | ${siteName}`,
    description:
      "Відгуки клієнтів після відвідування барбершопу, оцінки та послуги.",
  },
  "/booking": {
    title: `Онлайн-запис | ${siteName}`,
    description:
      "Вибери послугу, майстра та вільний час і підтвердь запис без акаунта.",
  },
} as const;

type PublicPath = keyof typeof pages;

export const publicPaths = Object.keys(pages) as PublicPath[];
export const privatePaths = [
  "/admin",
  "/api",
  "/hosting-check",
  "/review/",
  "/review-invite",
] as const;

export function publicSiteConfig() {
  let base: URL | null = null;
  const configured = process.env.PUBLIC_SITE_URL;

  if (configured) {
    try {
      const candidate = new URL(configured);
      if (
        candidate.protocol === "https:" &&
        candidate.pathname === "/" &&
        !candidate.search &&
        !candidate.hash &&
        !candidate.username &&
        !candidate.password
      ) {
        base = candidate;
      }
    } catch {
      // Unusable configuration leaves indexing disabled.
    }
  }

  return {
    base,
    indexable:
      base !== null &&
      process.env.NODE_ENV === "production" &&
      process.env.PUBLIC_SITE_INDEXABLE === "true",
  };
}

export function publicUrl(path: PublicPath, base: URL) {
  return path === "/" ? base.origin : new URL(path, base).href;
}

export function publicMetadata(path: PublicPath): Metadata {
  const { title, description } = pages[path];
  const { base, indexable } = publicSiteConfig();
  const url = base ? publicUrl(path, base) : undefined;

  return {
    title,
    description,
    robots: { index: indexable, follow: indexable },
    ...(url && { alternates: { canonical: url } }),
    openGraph: {
      type: "website",
      locale: "uk_UA",
      siteName,
      title,
      description,
      ...(base && {
        url,
        images: [
          {
            url: new URL("/demo/barbershop-interior.webp", base),
            width: 1536,
            height: 1024,
            alt: "Барберське крісло біля дзеркала",
          },
        ],
      }),
    },
  };
}
