import { useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import OpticalFieldCanvas from './OpticalFieldCanvas.jsx';
import OpticalSpecimenStage from './OpticalSpecimenStage.jsx';
import ScrollOpticalStory from './ScrollOpticalStory.jsx';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

function updateRowSheen(e, reduced) {
  if (reduced || e.pointerType !== 'mouse') return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--sheen-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--sheen-y', `${e.clientY - rect.top}px`);
}

export default function LandingPage({ onEnterWorkspace, onLaunchSpecimen }) {
  const reduced = useReducedMotion();
  const hudCoordRef = useRef(null);

  const handleCoordinateChange = useCallback((text) => {
    if (!hudCoordRef.current) return;
    hudCoordRef.current.textContent = text || '1000× OIL · GIEMSA · LOUPE 2.5×';
  }, []);

  return (
    <div className="flex flex-col">
      {/* ACT I: Full-Bleed 100svh Obsidian Optical Monolith Hero */}
      <section className="obsidian-chamber relative flex min-h-[calc(100svh-64px)] flex-col justify-between overflow-x-clip px-4 pb-6 pt-8 text-[#FAFAF8] sm:px-8 sm:pb-8 sm:pt-10">
        <OpticalFieldCanvas />
        <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0" />

        {/* Subtle 4-Corner Leica Viewfinder Brackets (Desktop) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-6 hidden lg:block">
          <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-white/20" />
          <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-white/20" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/20" />
          <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-white/20" />
        </div>

        {/* Center Monolith Stage */}
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            // OVERRIDE: canonical motion limit -> 380ms hero choreography [craft tier §5]
            transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
            className="flex flex-col items-center"
          >
            <h1 className="font-serif text-5xl font-normal leading-[0.94] tracking-[-0.025em] text-[#FAFAF8] sm:text-7xl lg:text-[5.5rem]">
              Di bawah lensa.
            </h1>

            <p className="mt-3 max-w-[30ch] text-sm font-normal text-[#9096A0] sm:max-w-none sm:text-base">
              Skrining mikroskopis malaria &amp; peta fokus{' '}
              <span className="whitespace-nowrap">Grad-CAM.</span>
            </p>
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            // OVERRIDE: canonical motion limit -> 380ms hero choreography [craft tier §5]
            transition={{ duration: 0.38, delay: reduced ? 0 : 0.06, ease: EASE_OUT_EXPO }}
            className="mt-6 sm:mt-8"
          >
            <OpticalSpecimenStage onCoordinateChange={handleCoordinateChange} />
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: reduced ? 0 : 0.14, ease: EASE_OUT_EXPO }}
            className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:mt-7"
          >
            <button type="button" onClick={onEnterWorkspace} className="btn-ivory group">
              <span>Masuk Laboratorium</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.14] px-5 text-sm font-medium text-[#E4E7EC] transition-colors duration-150 hover:border-white/35 hover:text-white sm:min-h-[42px]"
            >
              <span>Uji apusan tipis</span>
            </button>
          </motion.div>
        </div>

        {/* Quiet Edge Telemetry Strip */}
        <div className="relative z-10 mx-auto mt-6 flex w-full max-w-7xl items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
          <p
            ref={hudCoordRef}
            className="tabular-metric font-mono text-[11px] tracking-[0.08em] text-[#9096A0]"
          >
            1000× OIL · GIEMSA · LOUPE 2.5×
          </p>

          <a
            href="#narasi-optik"
            aria-label="Gulir ke narasi optik"
            className="inline-flex items-center gap-2 font-mono text-[11px] text-[#9096A0] transition-colors duration-150 hover:text-[#FAFAF8]"
          >
            <span className="hidden sm:inline">94,57% · MobileNetV2</span>
            <ChevronDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* ACT II: Sticky Scroll-Choreographed Optical Scanner Story */}
      <ScrollOpticalStory onLaunchSpecimen={onLaunchSpecimen} />

      {/* ACT III: Warm Museum Alabaster — Architectural Full-Width Lens Lineup & Specs */}
      <section
        id="mode-lensa"
        className="alabaster-surface surface-alabaster w-full py-20 sm:py-28"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-serif text-4xl font-normal tracking-[-0.02em] text-[#0A0B0D] sm:text-6xl">
              Pilih lensa.
            </h2>
            <span className="font-mono text-xs text-[#555B64]">
              Dua mode analisis klinis
            </span>
          </div>

          <div className="mt-10 divide-y divide-[#0A0B0D]/[0.12] border-y border-[#0A0B0D]/[0.12]">
            {/* Row 01: Single Cell */}
            <button
              type="button"
              onClick={() => onLaunchSpecimen('single', 'sample-parasitized')}
              onPointerMove={(e) => updateRowSheen(e, reduced)}
              className="row-sheen group flex w-full cursor-pointer flex-col gap-6 py-8 text-left sm:flex-row sm:items-center sm:justify-between sm:py-10"
            >
              <div className="relative z-10 flex items-center gap-5 sm:gap-8">
                <span className="tabular-metric font-mono text-xs text-[#555B64]">01</span>
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#0A0B0D]/15 bg-[#0A0B0D] p-1.5 shadow-md sm:h-20 sm:w-20">
                  <img
                    src="/samples/parasitized.png"
                    alt="Spesimen Sel Tunggal"
                    className="aperture-mask h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-3xl font-normal tracking-[-0.02em] text-[#0A0B0D] sm:text-5xl">
                    Sel Tunggal
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#555B64]">
                    Grad-CAM · Sigmoid 0,50
                  </p>
                </div>
              </div>

              <span className="relative z-10 inline-flex items-center gap-2 self-end text-sm font-semibold text-[#0A0B0D] sm:self-center">
                <span>Buka Lensa</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </button>

            {/* Row 02: Multi-Cell Smear */}
            <button
              type="button"
              onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
              onPointerMove={(e) => updateRowSheen(e, reduced)}
              className="row-sheen group flex w-full cursor-pointer flex-col gap-6 py-8 text-left sm:flex-row sm:items-center sm:justify-between sm:py-10"
            >
              <div className="relative z-10 flex items-center gap-5 sm:gap-8">
                <span className="tabular-metric font-mono text-xs text-[#555B64]">02</span>
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#0A0B0D]/15 bg-white shadow-md sm:h-20 sm:w-28">
                  <img
                    src="/samples/smear_sample.jpg"
                    alt="Spesimen Apusan Multi-Sel"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-3xl font-normal tracking-[-0.02em] text-[#0A0B0D] sm:text-5xl">
                    Apusan Multi-Sel
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#555B64]">
                    Watershed · Estimasi Parasitemia
                  </p>
                </div>
              </div>

              <span className="relative z-10 inline-flex items-center gap-2 self-end text-sm font-semibold text-[#0A0B0D] sm:self-center">
                <span>Buka Lensa</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>

          {/* Monumental Typographic Specification Strip */}
          <div id="spesifikasi" className="mt-20 sm:mt-24">
            <dl className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
              <div className="border-t border-[#0A0B0D]/20 pt-5">
                <dt className="font-mono text-xs text-[#555B64]">Akurasi validasi</dt>
                <dd className="tabular-metric mt-2 font-serif text-3xl text-[#0A0B0D] sm:text-5xl">
                  94,57%
                </dd>
              </div>
              <div className="border-t border-[#0A0B0D]/20 pt-5">
                <dt className="font-mono text-xs text-[#555B64]">Klasifikasi</dt>
                <dd className="mt-2 font-serif text-2xl text-[#0A0B0D] sm:text-4xl">
                  MobileNetV2
                </dd>
              </div>
              <div className="border-t border-[#0A0B0D]/20 pt-5">
                <dt className="font-mono text-xs text-[#555B64]">Explainability</dt>
                <dd className="mt-2 font-serif text-2xl text-[#0A0B0D] sm:text-4xl">
                  Grad-CAM
                </dd>
              </div>
              <div className="border-t border-[#0A0B0D]/20 pt-5">
                <dt className="font-mono text-xs text-[#555B64]">Segmentasi</dt>
                <dd className="mt-2 font-serif text-2xl text-[#0A0B0D] sm:text-4xl">
                  Watershed
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ACT IV: Quiet Obsidian Closing Portal */}
      <section className="obsidian-chamber relative border-t border-white/[0.08] px-4 py-24 text-center text-[#FAFAF8] sm:px-6 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-serif text-4xl font-normal leading-[1.02] tracking-[-0.02em] text-[#FAFAF8] sm:text-6xl">
            Periksa spesimen Anda.
          </h2>
          <div className="mt-8 flex justify-center">
            <button type="button" onClick={onEnterWorkspace} className="btn-ivory group">
              <span>Masuk Laboratorium</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
