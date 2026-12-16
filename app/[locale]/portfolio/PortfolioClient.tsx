"use client";

import { LocaleLink as Link } from "@/components/ui/locale-link";
import Image from "next/image";
import T from "@/components/T";
import { TRANSCRIBER_ENABLED } from "@/lib/featureFlags";
import { Reveal } from "@/components/ui/reveal";

const PDF_READER_URL = "https://play.google.com/store/apps/details?id=tinka.imagepdf";

export default function PortfolioClient() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-28 pb-16">
      <Reveal className="mb-8">
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">
          <T path="portfolioPage.title" />
        </h1>

        <p className="mt-3 text-muted-foreground text-base md:text-lg">
          <T path="portfolioPage.subtitle" />
        </p>
      </Reveal>

      {/* ── Produsele noastre — gata de folosit acum ── */}
      <div>
        <Reveal className="flex items-center gap-3 mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Tinkora
          </span>
          <h2 className="text-2xl font-bold text-white">
            <T path="portfolioPage.tinkoraTitle" />
          </h2>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* TINKA Transcriber — ascuns temporar, vezi lib/featureFlags.ts */}
          {TRANSCRIBER_ENABLED && (
          <Reveal>
          <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-2xl">🎙</span>
                <h3 className="mt-2 font-bold text-white text-lg">TINKA Transcriber</h3>
                <p className="text-xs text-amber-400 mt-0.5">Audio → Text cu AI local</p>
              </div>
              <span className="text-xs rounded-full border border-green-500/30 bg-green-500/10 text-green-400 px-2 py-0.5">
                <T path="portfolioPage.available" />
              </span>
            </div>
            <p className="text-sm text-gray-400 flex-1">
              <T path="portfolioPage.transcriberDesc" />
            </p>
            <div className="flex gap-2 pt-2">
              <Link
                href="/download"
                className="flex-1 text-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400 text-sm py-2 hover:bg-amber-500/20 transition-colors"
              >
                <T path="portfolioPage.downloadBtn" />
              </Link>
              <Link
                href="/cumparare"
                className="flex-1 text-center rounded-lg bg-amber-500 text-black text-sm font-bold py-2 hover:bg-amber-400 transition-colors"
              >
                199 MDL
              </Link>
            </div>
          </div>
          </Reveal>
          )}

          {/* TINKA Image-PDF Editor — aplicație Android, live pe Google Play */}
          <Reveal delay={0.08}>
          <div className="rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/5 to-transparent p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Image
                  src="/image/tinka-imagepdf-icon.webp"
                  alt="TINKA Image-PDF Editor"
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-xl"
                />
                <div>
                  <h3 className="font-bold text-white text-lg leading-tight">TINKA Image-PDF Editor</h3>
                  <p className="text-xs text-sky-400 mt-0.5">
                    <T path="portfolioPage.pdfReaderTag" />
                  </p>
                </div>
              </div>
              <span className="text-xs rounded-full border border-green-500/30 bg-green-500/10 text-green-400 px-2 py-0.5 shrink-0 ml-2">
                <T path="portfolioPage.available" />
              </span>
            </div>
            <p className="text-sm text-gray-400 flex-1">
              <T path="portfolioPage.pdfReaderDesc" />
            </p>
            <Link
              href={PDF_READER_URL}
              target="_blank"
              rel="noreferrer"
              className="text-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 text-sm py-2 hover:bg-sky-500/20 transition-colors"
            >
              <T path="portfolioPage.playStoreBtn" />
            </Link>
          </div>
          </Reveal>

          {/* VIALA */}
          <Reveal delay={0.16}>
          <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-950/40 via-blue-950/30 to-transparent p-6 flex flex-col gap-4 relative overflow-hidden">
            {/* Glow effect */}
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

            <div className="flex items-start justify-between">
              <div className="flex-1">
                {/* Logo */}
                <Image
                  src="/image/viala-logo-dark.png"
                  alt="VIALA"
                  width={188}
                  height={69}
                  className="h-8 w-auto object-contain"
                  onError={(e) => { e.currentTarget.style.display = "none" }}
                />
                <p className="text-xs text-cyan-400 mt-2 font-medium tracking-wider uppercase">
                  AI Care for Human Connection
                </p>
              </div>
              <span className="text-xs rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 px-2 py-0.5 flex-shrink-0 ml-2">
                <T path="portfolioPage.inDevelopment" />
              </span>
            </div>

            <p className="text-sm text-gray-300 flex-1 leading-relaxed">
              <T path="portfolioPage.vialaDesc" />
            </p>

            {/* Teaser */}
            <div className="rounded-lg border border-cyan-500/15 bg-cyan-500/5 px-3 py-2 text-xs text-cyan-300/70 italic">
              <T path="portfolioPage.vialaTease" />
            </div>
          </div>
          </Reveal>

          {/* Tidur Lena — calculator de somn, live pe tinka.md/tidur-lena */}
          <Reveal delay={0.24}>
          <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Image
                  src="/tidur-lena/icon-512.png"
                  alt="Tidur Lena"
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-xl"
                />
                <div>
                  <h3 className="font-bold text-white text-lg leading-tight">Tidur Lena</h3>
                  <p className="text-xs text-amber-400 mt-0.5">
                    <T path="portfolioPage.tidurLenaTag" />
                  </p>
                </div>
              </div>
              <span className="text-xs rounded-full border border-green-500/30 bg-green-500/10 text-green-400 px-2 py-0.5 shrink-0 ml-2">
                <T path="portfolioPage.available" />
              </span>
            </div>
            <p className="text-sm text-gray-400 flex-1">
              <T path="portfolioPage.tidurLenaDesc" />
            </p>
            <a
              href="https://tinka.md/tidur-lena"
              target="_blank"
              rel="noopener noreferrer"
              className="text-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400 text-sm py-2 hover:bg-amber-500/20 transition-colors"
            >
              <T path="portfolioPage.tryProjectBtn" />
            </a>
          </div>
          </Reveal>

        </div>
      </div>

      {/* ── Proiecte demonstrative — construite de TINKA AI, nu produse de vânzare ── */}
      <div className="mt-16 border-t border-white/5 pt-12">
        <Reveal className="mb-8">
          <h2 className="text-2xl font-bold text-white">
            <T path="portfolioPage.demoProjectTitle" />
          </h2>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Reveal>
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-transparent overflow-hidden flex flex-col">
            <div className="relative aspect-video">
              <Image
                src="/image/planet-weight-preview.png"
                alt="Planet Weight"
                fill
                className="object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-4 flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-white text-lg">Planet Weight</h3>
                  <p className="text-xs text-violet-400 mt-0.5">
                    <T path="portfolioPage.planetWeightTag" />
                  </p>
                </div>
                <span className="text-xs rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-400 px-2 py-0.5 shrink-0 ml-2">
                  <T path="portfolioPage.demoProjectBadge" />
                </span>
              </div>
              <p className="text-sm text-gray-400 flex-1">
                <T path="portfolioPage.planetWeightDesc" />
              </p>
              <Link
                href="/contact"
                className="text-center rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-400 text-sm py-2 hover:bg-violet-500/20 transition-colors"
              >
                <T path="portfolioPage.discussProjectBtn" />
              </Link>
            </div>
          </div>
          </Reveal>

          {/* Color-X-Ar — exponat AR pentru muzeu */}
          <Reveal delay={0.08}>
          <div className="rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/5 to-transparent overflow-hidden flex flex-col">
            <div className="relative aspect-video">
              <Image
                src="/image/color-x-ar-icon.png"
                alt="Color-X-Ar"
                fill
                className="object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-4 flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-white text-lg">Color-X-Ar</h3>
                  <p className="text-xs text-fuchsia-400 mt-0.5">
                    <T path="portfolioPage.colorXArTag" />
                  </p>
                </div>
                <span className="text-xs rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-400 px-2 py-0.5 shrink-0 ml-2">
                  <T path="portfolioPage.demoProjectBadge" />
                </span>
              </div>
              <p className="text-sm text-gray-400 flex-1">
                <T path="portfolioPage.colorXArDesc" />
              </p>
              <Link
                href="/contact"
                className="text-center rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-400 text-sm py-2 hover:bg-fuchsia-500/20 transition-colors"
              >
                <T path="portfolioPage.discussProjectBtn" />
              </Link>
            </div>
          </div>
          </Reveal>

          {/* Virtual QR Ghid — ghid local de muzeu, activare prin QR, fără internet */}
          <Reveal delay={0.16}>
          <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 to-transparent overflow-hidden flex flex-col">
            <div className="relative aspect-video flex items-center justify-center bg-cyan-500/5">
              <span className="text-6xl" aria-hidden="true">📲</span>
            </div>
            <div className="p-6 flex flex-col gap-4 flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-white text-lg">Virtual QR Ghid</h3>
                  <p className="text-xs text-cyan-400 mt-0.5">
                    <T path="portfolioPage.qrGuideTag" />
                  </p>
                </div>
                <span className="text-xs rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 px-2 py-0.5 shrink-0 ml-2">
                  <T path="portfolioPage.demoProjectBadge" />
                </span>
              </div>
              <p className="text-sm text-gray-400 flex-1">
                <T path="portfolioPage.qrGuideDesc" />
              </p>
              <Link
                href="/contact"
                className="text-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-sm py-2 hover:bg-cyan-500/20 transition-colors"
              >
                <T path="portfolioPage.discussProjectBtn" />
              </Link>
            </div>
          </div>
          </Reveal>
        </div>
      </div>

      {/* ── Servicii de dezvoltare personalizată — la cerere, nu produse gata făcute ── */}
      <div className="mt-16 border-t border-white/5 pt-12">
        <Reveal className="mb-8">
          <h2 className="text-2xl font-bold text-white">
            <T path="portfolioPage.customServicesTitle" />
          </h2>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* CRM personalizat */}
          <Reveal>
          <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-2xl">🗂️</span>
                <h3 className="mt-2 font-bold text-white text-lg">
                  <T path="portfolioPage.crmTitle" />
                </h3>
              </div>
              <span className="text-xs rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-0.5 shrink-0 ml-2">
                <T path="portfolioPage.onDemandBadge" />
              </span>
            </div>
            <p className="text-sm text-gray-400 flex-1">
              <T path="portfolioPage.crmDesc" />
            </p>
            <Link
              href="/solutions/software-personalizat"
              className="text-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-sm py-2 hover:bg-emerald-500/20 transition-colors"
            >
              <T path="portfolioPage.viewDetailsBtn" />
            </Link>
          </div>
          </Reveal>

          {/* Asistent AI Personal */}
          <Reveal delay={0.08}>
          <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/5 to-transparent p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-2xl">🤖</span>
                <h3 className="mt-2 font-bold text-white text-lg">
                  <T path="portfolioPage.aiAssistantTitle" />
                </h3>
              </div>
              <span className="text-xs rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 px-2 py-0.5 shrink-0 ml-2">
                <T path="portfolioPage.onDemandBadge" />
              </span>
            </div>
            <p className="text-sm text-gray-400 flex-1">
              <T path="portfolioPage.aiAssistantDesc" />
            </p>
            <Link
              href="/solutions/automatizari-business"
              className="text-center rounded-lg border border-orange-500/30 bg-orange-500/10 text-orange-400 text-sm py-2 hover:bg-orange-500/20 transition-colors"
            >
              <T path="portfolioPage.viewDetailsBtn" />
            </Link>
          </div>
          </Reveal>

          {/* Moodle e-learning */}
          <Reveal delay={0.16}>
          <div className="rounded-2xl border border-rose-500/20 bg-gradient-to-br from-rose-500/5 to-transparent p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-2xl">🎓</span>
                <h3 className="mt-2 font-bold text-white text-lg">
                  <T path="portfolioPage.moodleTitle" />
                </h3>
              </div>
              <span className="text-xs rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-400 px-2 py-0.5 shrink-0 ml-2">
                <T path="portfolioPage.onDemandBadge" />
              </span>
            </div>
            <p className="text-sm text-gray-400 flex-1">
              <T path="portfolioPage.moodleDesc" />
            </p>
            <Link
              href="/solutions/elearning"
              className="text-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-sm py-2 hover:bg-rose-500/20 transition-colors"
            >
              <T path="portfolioPage.viewDetailsBtn" />
            </Link>
          </div>
          </Reveal>

        </div>
      </div>
    </main>
  );
}
