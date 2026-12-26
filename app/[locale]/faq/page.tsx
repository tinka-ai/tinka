// app/[locale]/faq/page.tsx — Server Component (necesar pentru metadata SEO)
import type { Metadata } from "next"
import type { Locale } from "@/contexts/locale-context"
import { ro } from "@/locales/ro"
import { en } from "@/locales/en"
import { ru } from "@/locales/ru"
import FaqClient from "./FaqClient"

const LOCALES: Locale[] = ["ro", "en", "ru"]
const DICTS = { ro, en, ru } as const

function urlFor(locale: Locale, path: string) {
  const prefix = locale === "ro" ? "" : `/${locale}`
  return `https://tinka.md${prefix}${path}`
}

const META: Record<Locale, { title: string; description: string }> = {
  ro: {
    title: "Întrebări frecvente",
    description:
      "Răspunsuri rapide la cele mai frecvente întrebări despre colaborarea cu TINKA AI: cum începem, termene de livrare, plăți și contract, mentenanță, hosting, stack tehnologic și protecția datelor.",
  },
  en: {
    title: "FAQ",
    description:
      "Quick answers to the most common questions about working with TINKA AI: how to start, delivery time, payments and contract, maintenance, hosting, tech stack and data protection.",
  },
  ru: {
    title: "Частые вопросы",
    description:
      "Быстрые ответы на самые частые вопросы о сотрудничестве с TINKA AI: как начать, сроки выполнения, оплата и договор, поддержка, хостинг, технологический стек и защита данных.",
  },
}

const OG_LOCALE: Record<Locale, string> = { ro: "ro_MD", en: "en_US", ru: "ru_MD" }

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params
  const locale = (LOCALES.includes(raw as Locale) ? raw : "ro") as Locale
  const m = META[locale]
  const url = urlFor(locale, "/faq")

  return {
    title: m.title,
    description: m.description,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: {
      canonical: url,
      languages: {
        "x-default": urlFor("ro", "/faq"),
        ro: urlFor("ro", "/faq"),
        en: urlFor("en", "/faq"),
        ru: urlFor("ru", "/faq"),
      },
    },
    openGraph: {
      title: m.title,
      description: m.description,
      url,
      siteName: "TINKA AI",
      locale: OG_LOCALE[locale],
      type: "website",
      images: [{ url: "https://tinka.md/image/og-image.webp", width: 1200, height: 630, alt: m.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: m.title,
      description: m.description,
      images: ["https://tinka.md/image/og-image.webp"],
    },
  }
}

const BREADCRUMB_LABEL: Record<Locale, { home: string; faq: string }> = {
  ro: { home: "Acasă", faq: "Întrebări frecvente" },
  en: { home: "Home", faq: "FAQ" },
  ru: { home: "Главная", faq: "Частые вопросы" },
}

// Schema FAQPage construita din exact aceleasi 8 intrebari/raspunsuri
// (dict.faq.question1..question8) care sunt randate vizibil mai jos de
// FaqClient, ca schema sa corespunda mereu cu ce se vede pe pagina.
function FaqJSONLD({ locale }: { locale: Locale }) {
  const dict = DICTS[locale]
  const questions = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => (dict.faq as any)[`question${n}`] as { q: string; a: string })
  const url = urlFor(locale, "/faq")
  const bc = BREADCRUMB_LABEL[locale]

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: bc.home, item: urlFor(locale, "") || urlFor(locale, "/") },
          { "@type": "ListItem", position: 2, name: bc.faq, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: questions.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  }

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  )
}

export default async function Page({ params }: Props) {
  const { locale: raw } = await params
  const locale = (LOCALES.includes(raw as Locale) ? raw : "ro") as Locale
  return (
    <>
      <FaqJSONLD locale={locale} />
      <FaqClient />
    </>
  )
}
