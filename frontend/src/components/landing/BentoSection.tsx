import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Lightning,
  Stack,
  Target,
} from "@phosphor-icons/react/ssr";

import { LANDING_METRICS, LANDING_SAMPLES } from "@/data/model-metrics";
import { formatMs, percent } from "@/lib/format";

export function BentoSection() {
  const [mobilenet, efficientnet] = LANDING_METRICS.models;
  const models = [
    { ...mobilenet, icon: <Lightning size={16} weight="fill" className="text-brand" /> },
    { ...efficientnet, icon: <Target size={16} weight="bold" className="text-brand" /> },
  ];

  return (
    <section
      id="fitur"
      className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24"
    >
      <div className="max-w-2xl">
        <h2 className="text-3xl font-semibold leading-[1.05] tracking-tight md:text-5xl">
          Dua model, satu alur kerja.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Pilih Mode Cepat untuk lapangan atau Mode Presisi untuk validasi.
          Bandingkan keduanya saat butuh kepastian.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
        <article className="rounded-3xl border border-line bg-surface p-6 md:col-span-7 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold tracking-tight">
                Mode Cepat vs Presisi
              </h3>
              <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-muted">
                Dua arsitektur dilatih pada split dan preprocessing yang sama,
                lalu dievaluasi pada 1.221 citra test.
              </p>
            </div>
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-ink sm:flex">
              <Cpu size={20} />
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {models.map((model) => (
              <div
                key={model.key}
                className="flex flex-col justify-between rounded-2xl border border-line/80 bg-paper p-4 md:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {model.icon}
                      {model.role}
                    </span>
                    <span className="font-mono text-[11px] text-muted">
                      {model.name}
                    </span>
                  </div>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-semibold tracking-tight">
                      {percent(model.accuracy)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">Akurasi test set</p>
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
                  <div>
                    <dt className="text-muted">Inferensi</dt>
                    <dd className="mt-1 font-mono text-ink">
                      {formatMs(model.inferenceMs, 1)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Ukuran model</dt>
                    <dd className="mt-1 font-mono text-ink">
                      {model.sizeMb.toLocaleString("id-ID", {
                        maximumFractionDigits: 1,
                      })}{" "}
                      MB
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <Link
            href="/dashboard?tab=compare"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 transition-colors hover:underline"
          >
            Lihat perbandingan lengkap
            <ArrowUpRight size={14} weight="bold" />
          </Link>
        </article>

        <article className="flex flex-col justify-between gap-8 rounded-3xl bg-brand p-6 text-white shadow-[0_24px_60px_-40px_rgba(31,92,67,0.7)] md:col-span-5 md:p-8">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-white/75">Dataset IP102</p>
            <Stack size={18} className="text-accent" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-5xl font-semibold tracking-tight md:text-6xl">
                {LANDING_METRICS.numClasses}
              </p>
              <p className="mt-2 text-sm text-white/80">Kelas hama</p>
            </div>
            <div>
              <p className="text-5xl font-semibold tracking-tight md:text-6xl">
                {LANDING_METRICS.datasetTotal.toLocaleString("id-ID")}
              </p>
              <p className="mt-2 text-sm text-white/80">
                Citra terverifikasi
              </p>
            </div>
          </div>
          <p className="border-t border-white/15 pt-5 text-sm leading-relaxed text-white/80">
            Split train, validasi, dan test tervalidasi tanpa gambar hilang.
          </p>
        </article>

        <article className="rounded-3xl border border-line bg-surface p-6 md:col-span-12 md:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="text-xl font-semibold tracking-tight">
                Hama yang sering ditemui
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Empat contoh citra nyata dari test set IP102.
              </p>
            </div>
            <Link
              href="/dashboard?tab=catalog"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 transition-colors hover:underline"
            >
              Jelajahi 102 katalog
              <ArrowUpRight size={14} weight="bold" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {LANDING_SAMPLES.map((sample) => (
              <figure key={sample.label} className="group">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-soft">
                  <Image
                    src={sample.src}
                    alt={sample.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium">
                    {sample.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted">
                    {sample.label}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
