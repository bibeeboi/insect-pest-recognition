import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Gauge,
  Lightning,
  Stack,
} from "@phosphor-icons/react/ssr";

export function HeroSection() {
  return (
    <section className="relative mx-auto max-w-[1280px] px-5 pb-16 pt-10 md:px-8 md:pt-16 lg:pb-24 lg:pt-20">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="rise lg:col-span-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand">
            IP102 · Dual Model
          </p>
          <h1 className="mt-5 text-[2.7rem] font-semibold leading-[1.04] tracking-tight md:text-6xl lg:text-[4.1rem]">
            Deteksi <span className="text-brand">102 hama</span> dari satu foto.
          </h1>
          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted md:text-lg">
            EfficientNet-B0 dan MobileNetV2 berjalan bersamaan pada setiap
            foto, lengkap dengan konsensus dan saran penanganan.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-brand-strong active:translate-y-0"
            >
              Mulai Deteksi
              <ArrowRight size={16} weight="bold" />
            </Link>
            <Link
              href="/dashboard?tab=compare"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-6 text-sm font-medium text-ink transition-colors hover:border-brand/40 hover:bg-soft hover:text-brand"
            >
              Bandingkan Model
            </Link>
          </div>
        </div>

        <div className="rise rise-2 lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink shadow-[0_30px_80px_-44px_rgba(19,34,26,0.55)] ring-1 ring-brand/15 sm:aspect-[16/11] lg:aspect-[5/4.6]">
            <Image
              src="/assets/hero.jpg"
              alt="Contoh citra hama dari dataset IP102"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center gap-2">
              <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white">
                <Stack size={14} weight="bold" />
                102 Kelas
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink">
                <Lightning size={14} weight="fill" />
                Dual AI
              </span>
              <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white">
                <Gauge size={14} weight="bold" />
                Siap Lapangan
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
