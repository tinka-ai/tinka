import type { MetadataRoute } from "next"
import { articles } from "./blog/blogData"
import { TRANSCRIBER_ENABLED } from "@/lib/featureFlags"
import type { Locale } from "@/contexts/locale-context"
import { SERVICE_SLUGS } from "./[locale]/solutions/services-data"

const LOCALES: Locale[] = ["ro", "en", "ru"]
const baseUrl = "https://tinka.md"

function urlFor(locale: Locale, path: string) {
  const prefix = locale === "ro" ? "" : `/${locale}`
  return `${baseUrl}${prefix}${path}`
}

function alternatesFor(path: string) {
  return {
    languages: {
      "x-default": urlFor("ro", path),
      ro: urlFor("ro", path),
      en: urlFor("en", path),
      ru: urlFor("ru", path),
    },
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  // lastModified per pagina statica = data reala a ultimei modificari de
  // continut vizibil (verificata din `git log` pe fisierul care randeaza
  // continutul paginii respective), NU data build-ului. Google trateaza cu
  // scepticism un lastmod care se schimba la fiecare deploy indiferent daca
  // pagina chiar s-a schimbat. Actualizeaza manual data de mai jos DOAR cand
  // continutul vizibil al paginii respective chiar se modifica.
  const staticPages: {
    path: string
    priority: number
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
    lastModified: Date
  }[] = [
    // ── Core pages ────────────────────────────────────────────
    { path: "",             priority: 1.0, changeFrequency: "weekly",  lastModified: new Date("2026-12-26") },
    { path: "/solutions",   priority: 0.9, changeFrequency: "monthly", lastModified: new Date("2026-09-24") },
    { path: "/about",       priority: 0.8, changeFrequency: "monthly", lastModified: new Date("2026-11-12") },
    { path: "/contact",     priority: 0.8, changeFrequency: "monthly", lastModified: new Date("2026-09-24") },
    { path: "/portfolio",   priority: 0.8, changeFrequency: "monthly", lastModified: new Date("2026-12-16") },
    { path: "/case-studies",priority: 0.8, changeFrequency: "monthly", lastModified: new Date("2026-11-12") },
    { path: "/blog",        priority: 0.9, changeFrequency: "weekly",  lastModified: new Date("2026-09-24") },
    { path: "/faq",         priority: 0.7, changeFrequency: "monthly", lastModified: new Date("2026-12-26") },

    // ── Tinkora — produse (ascunse temporar din sitemap cât timp TRANSCRIBER_ENABLED === false) ──
    ...(TRANSCRIBER_ENABLED ? [
      { path: "/download",    priority: 0.9, changeFrequency: "weekly",  lastModified: new Date("2026-09-24") } as const,
      { path: "/cumparare",   priority: 0.9, changeFrequency: "monthly", lastModified: new Date("2026-09-24") } as const,
    ] : []),

    // ── Legal ─────────────────────────────────────────────────
    { path: "/privacy",     priority: 0.4, changeFrequency: "yearly",  lastModified: new Date("2026-09-24") },
    { path: "/terms",       priority: 0.4, changeFrequency: "yearly",  lastModified: new Date("2026-09-24") },
  ]

  // /app-privacy traieste in afara arborelui [locale] (document de
  // conformitate Google Play, un singur URL, fara localizare) — o singura
  // intrare in sitemap, nu una per limba ca restul paginilor statice.
  const appPrivacyEntry = {
    url: `${baseUrl}/app-privacy`,
    lastModified: new Date("2026-12-20"),
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }

  // /tidur-lena — pagina statica autonoma (calculator de somn), trilingva in
  // interiorul ei prin JS, fara meniu si fara layout-ul app/[locale] — un
  // singur URL, la fel ca /app-privacy mai sus.
  const tidurLenaEntry = {
    url: `${baseUrl}/tidur-lena`,
    lastModified: new Date("2026-12-26"),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }

  // Fiecare pagina statica exista acum ca URL real si distinct in toate cele
  // 3 limbi (romana fara prefix, engleza/rusa cu /en, /ru) — cate o intrare
  // per limba, cu hreflang catre celelalte variante reale (nu mai e nevoie
  // de comentariul defensiv anterior, care evita exact aceasta situatie cat
  // timp nu existau rute distincte pentru en/ru).
  const staticEntries = staticPages.flatMap(({ path, priority, changeFrequency, lastModified }) =>
    LOCALES.map((locale) => ({
      url: urlFor(locale, path),
      lastModified,
      changeFrequency,
      priority,
      alternates: alternatesFor(path),
    }))
  )

  const blogEntries = articles.flatMap((article) =>
    LOCALES.map((locale) => ({
      url: urlFor(locale, `/blog/${article.slug}`),
      lastModified: new Date(article.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: alternatesFor(`/blog/${article.slug}`),
    }))
  )

  // Cele 9 pagini dedicate de servicii (/solutions/<slug>) — vezi
  // app/[locale]/solutions/services-data.ts pentru sursa unica a slug-urilor.
  // lastModified = data ultimei modificari a template-ului de pagina de
  // serviciu (app/[locale]/solutions/[service]/page.tsx); actualizeaz-o cand
  // template-ul sau datele de serviciu chiar se schimba.
  const serviceEntries = SERVICE_SLUGS.flatMap((slug) =>
    LOCALES.map((locale) => ({
      url: urlFor(locale, `/solutions/${slug}`),
      lastModified: new Date("2026-12-26"),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: alternatesFor(`/solutions/${slug}`),
    }))
  )

  return [...staticEntries, appPrivacyEntry, tidurLenaEntry, ...blogEntries, ...serviceEntries]
}
