import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import OpticalSpecimenStage from './OpticalSpecimenStage.jsx';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export default function LandingPage({ onEnterWorkspace, onLaunchSpecimen }) {
  const reduced = useReducedMotion();

  return (
    <div className="flex flex-col">
      {/* Band A: Full-Viewport Dark Optical Chamber Hero */}
      <section className="deep-optical-surface surface-deep relative flex min-h-[calc(100vh-64px)] flex-col justify-between overflow-x-clip text-[#F7F9FA]">
        <div
          aria-hidden="true"
          className="hero-film-grain pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:gap-12">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="min-w-0"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9CC2CC]">
                PARASIGHT · MIKROSKOPI MALARIA
              </p>

              <h1 className="mt-5 font-display text-5xl font-bold leading-[0.98] tracking-[-0.04em] text-white sm:text-7xl lg:text-[5.5rem]">
                Lihat yang tersembunyi.
              </h1>

              <p className="mt-6 max-w-[38ch] text-base leading-relaxed text-[#B8D4DC] sm:text-lg">
                Klasifikasi sel darah dan peta fokus Grad-CAM, dalam satu lensa.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className="lux-cta group"
                >
                  <span>Mulai Skrining</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
                  className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#7DD3FC] transition-colors duration-150 hover:text-white sm:min-h-[40px]"
                >
                  <span>Coba apusan</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </motion.div>

            <OpticalSpecimenStage variant="dark" onLaunchSpecimen={onLaunchSpecimen} />
          </div>
        </div>

        {/* Minimal Hero Footer: Metrics Strip & Quiet Scroll Cue */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 py-5 sm:px-6">
          <p className="tabular-metric font-mono text-xs text-[#9CC2CC]">
            94,57% validasi · MobileNetV2 · Grad-CAM · Watershed
          </p>

          <a
            href="#cara-kerja"
            aria-label="Gulir ke pilihan lensa"
            className="inline-flex items-center gap-2 text-xs text-[#9CC2CC] transition-colors duration-150 hover:text-white"
          >
            <span className="h-5 w-px bg-white/25" aria-hidden="true" />
            <ChevronDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Band B: Two Modes on Quiet Mineral Paper */}
      <section
        id="cara-kerja"
        className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28"
      >
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        >
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0F1D22] sm:text-4xl">
            Dua lensa.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
            {/* Launcher 1: Single Cell */}
            <button
              type="button"
              onClick={() => onLaunchSpecimen('single', 'sample-parasitized')}
              className="group flex min-h-[44px] cursor-pointer flex-col items-start rounded-2xl border border-[#0F1D22]/[0.08] bg-white/80 p-6 text-left transition-[border-color,background-color,box-shadow] duration-150 hover:border-[#0E7490]/35 hover:bg-white hover:shadow-lg sm:p-8"
            >
              <div className="flex w-full items-center justify-center py-4">
                <div className="eyepiece-lens-dark h-44 w-44 overflow-hidden rounded-full transition-[transform,box-shadow] duration-150 group-hover:-translate-y-0.5 sm:h-52 sm:w-52">
                  <img
                    src="/samples/parasitized.png"
                    alt="Spesimen Sel Tunggal Parasitized"
                    className="aperture-mask h-full w-full object-contain p-5"
                  />
                </div>
              </div>

              <div className="mt-6 flex w-full items-end justify-between gap-4 border-t border-[#0F1D22]/[0.08] pt-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F1D22]">
                    Sel Tunggal
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#445860]">
                    Grad-CAM · Sigmoid
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#0E7490] transition-transform duration-150 group-hover:translate-x-1"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* Launcher 2: Multi-Cell Smear */}
            <button
              type="button"
              onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
              className="group flex min-h-[44px] cursor-pointer flex-col items-start rounded-2xl border border-[#0F1D22]/[0.08] bg-white/80 p-6 text-left transition-[border-color,background-color,box-shadow] duration-150 hover:border-[#0E7490]/35 hover:bg-white hover:shadow-lg sm:p-8"
            >
              <div className="flex w-full flex-1 items-center justify-center py-4">
                <div className="w-full max-w-[300px] overflow-hidden rounded-xl border border-[#0F1D22]/[0.1] bg-white shadow-md transition-[transform,box-shadow] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-xl">
                  <img
                    src="/samples/smear_sample.jpg"
                    alt="Spesimen Apusan Multi-Sel"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-6 flex w-full items-end justify-between gap-4 border-t border-[#0F1D22]/[0.08] pt-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F1D22]">
                    Apusan Multi-Sel
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#445860]">
                    Watershed · Parasitemia
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#0E7490] transition-transform duration-150 group-hover:translate-x-1"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Band C: Minimal Hairline Specification Ledger */}
      <section
        id="spesifikasi"
        className="mx-auto w-full max-w-4xl px-4 pb-24 pt-4 sm:px-6 lg:pb-28"
      >
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        >
          <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0F1D22]">
            Spesifikasi
          </h2>

          <dl className="mt-6 divide-y divide-[#0F1D22]/[0.09] border-y border-[#0F1D22]/[0.09] text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[#445860]">Klasifikasi</dt>
              <dd className="font-semibold text-[#0F1D22]">MobileNetV2 (224×224)</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[#445860]">Akurasi validasi</dt>
              <dd className="tabular-metric font-mono text-sm font-medium text-[#0F1D22]">
                94,57%
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[#445860]">Explainability</dt>
              <dd className="font-semibold text-[#0F1D22]">Grad-CAM</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="text-[#445860]">Segmentasi</dt>
              <dd className="font-semibold text-[#0F1D22]">Marker-Controlled Watershed</dd>
            </div>
          </dl>
        </motion.div>
      </section>
    </div>
  );
}
