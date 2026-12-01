import type { Metadata } from "next";
import { business } from "./business";

const siteName = business.name;
export const publicPageDefaults = {
  "/": {
    label: "Головна",
    title: `${siteName} · Барбершоп у Харкові`,
    description: `Чоловічі та жіночі стрижки у Харкові. Послуги, ціни та онлайн-запис у ${siteName}.`,
  },
  "/services": {
    label: "Послуги та ціни",
    title: `Ціни на стрижки в Харкові | ${siteName}`,
    description: `Прайс ${siteName} у Харкові. Порівняй ціни й тривалість стрижок, догляду за бородою та укладок.`,
  },
  "/barbers": {
    label: "Майстри",
    title: `Майстри барбершопу в Харкові | ${siteName}`,
    description: `Познайомся з майстрами ${siteName} у Харкові, переглянь їхні профілі та обери, до кого записатися.`,
  },
  "/reviews": {
    label: "Відгуки клієнтів",
    title: `Відгуки клієнтів | ${siteName}`,
    description:
      "Відгуки клієнтів після відвідування барбершопу, оцінки та послуги.",
  },
  "/booking": {
    label: "Онлайн-запис",
    title: `Запис до барбера в Харкові | ${siteName}`,
    description: `Онлайн-запис у ${siteName} в Харкові. Обери послугу, майстра й вільний час.`,
  },
} as const;

export type PublicPath = keyof typeof publicPageDefaults;

export const publicPaths = Object.keys(publicPageDefaults) as PublicPath[];
export const privatePaths = [
  "/admin",
  "/api/booking",
  "/api/internal",
  "/api/hosting-check",
  "/hosting-check",
  "/review/",
  "/review-invite",
] as const;

export function publicSiteConfig(savedPreference?: boolean | null) {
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

  const canIndex =
    base !== null &&
    process.env.NODE_ENV === "production" &&
    process.env.CABINET_CLOUDFLARE_PREVIEW !== "1";
  const indexingEnabled =
    savedPreference ?? process.env.PUBLIC_SITE_INDEXABLE === "true";

  return {
    base,
    canIndex,
    indexingEnabled,
    indexable: canIndex && indexingEnabled,
  };
}

type PagePath = PublicPath | `/services/${number}`;

export function publicUrl(path: PagePath, base: URL) {
  return path === "/" ? base.origin : new URL(path, base).href;
}

type SocialImage = { url: string; width: number; height: number; alt?: string };

export function publicMetadata(
  path: PublicPath,
  custom?: { title: string | null; description: string | null } | null,
  photo?: SocialImage,
  config = publicSiteConfig(),
): Metadata {
  const defaults = publicPageDefaults[path];
  return buildPublicMetadata(
    path,
    {
      title: custom?.title ?? defaults.title,
      description: custom?.description ?? defaults.description,
    },
    photo,
    config,
  );
}

export function buildPublicMetadata(
  path: PagePath,
  { title, description }: { title: string; description: string },
  photo?: SocialImage,
  { base, indexable } = publicSiteConfig(),
): Metadata {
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
      ...(url && { url }),
      ...(base &&
        photo && {
          images: [{ ...photo, url: new URL(photo.url, base) }],
        }),
    },
  };
}
