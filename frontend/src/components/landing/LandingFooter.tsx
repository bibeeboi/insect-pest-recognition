import Link from "next/link";
import { Leaf } from "@phosphor-icons/react/ssr";

export function LandingFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-accent">
                <Leaf size={18} weight="fill" />
              </span>
              <span className="text-[15px] font-semibold tracking-tight">
                AgroVision
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Alat deteksi dini hama untuk petani, koperasi, dan agronomis.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <Link href="/dashboard" className="text-muted transition-colors hover:text-brand">
              Dashboard
            </Link>
            <Link
              href="/dashboard?tab=catalog"
              className="text-muted transition-colors hover:text-brand"
            >
              102 Katalog
            </Link>
            <Link
              href="/dashboard?tab=compare"
              className="text-muted transition-colors hover:text-brand"
            >
              Bandingkan Model
            </Link>
          </nav>
        </div>
        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row">
          <span>© 2026 AgroVision AI</span>
          <span className="font-mono">
            IP102 · EfficientNet-B0 · MobileNetV2
          </span>
        </div>
      </div>
    </footer>
  );
}
