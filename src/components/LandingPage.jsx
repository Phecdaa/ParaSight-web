import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import OpticalSpecimenStage, { HERO_SPECIMENS } from './OpticalSpecimenStage.jsx';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

function SlideMicrometerTicks() {
  const ticks = Array.from({ length: 21 }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className="flex items-end justify-between border-b border-white/10 bg-[#07191E] px-4 py-2"
    >
      <div className="flex flex-1 items-end justify-between pr-4 opacity-45">
        {ticks.map((t) => (
          <span
            key={t}
            className={`w-px bg-white ${t % 5 === 0 ? 'h-2.5' : 'h-1.5'}`}
          />
        ))}
      </div>
      <span className="font-mono text-[10px] text-[#9CC2CC]">APUSAN TIPIS · MONOLAYER</span>
    </div>
  );
}

export default function LandingPage({ onEnterWorkspace, onLaunchSpecimen }) {
  const reduced = useReducedMotion();

  return (
    <div className="flex flex-col">
      {/* Band 1: Editorial Asymmetric Optical Hero */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
            className="min-w-0"
          >
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.032em] text-[#0F1D22] sm:text-5xl lg:text-[3.35rem]">
              Mikroskopi malaria, terbaca hingga fokus selnya.
            </h1>

            <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-[#445860] sm:text-lg">
              Klasifikasi <strong className="font-semibold text-[#0F1D22]">MobileNetV2</strong>, peta
              panas <strong className="font-semibold text-[#0F1D22]">Grad-CAM</strong>, dan estimasi{' '}
              <strong className="font-semibold text-[#0F1D22]">Parasitemia</strong> dalam satu ruang optik.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="btn-clinical group px-6 py-3 text-sm"
              >
                <span>Buka Ruang Skrining</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
                className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#0E7490] transition-colors duration-150 hover:text-[#0A5B71] sm:min-h-[40px]"
              >
                <span>Coba apusan tipis</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Monumental Yet Calm Real-Fact Anchor */}
            <div className="mt-12 border-t border-[#0F1D22]/[0.09] pt-6">
              <div className="flex flex-wrap items-baseline gap-x-8 gap-y-4">
                <div>
                  <p className="tabular-metric font-display text-3xl font-bold tracking-tight text-[#0F1D22] sm:text-4xl">
                    94,57%
                  </p>
                  <p className="mt-0.5 text-xs text-[#445860]">Akurasi validasi MobileNetV2</p>
                </div>

                <div className="hidden h-9 w-px bg-[#0F1D22]/[0.09] sm:block" aria-hidden="true" />

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#445860]">
                  <span>
                    <strong className="font-semibold text-[#0F1D22]">Grad-CAM</strong> · Fokus parasit
                  </span>
                  <span>
                    <strong className="font-semibold text-[#0F1D22]">Watershed</strong> · Multi-sel
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <OpticalSpecimenStage onLaunchSpecimen={onLaunchSpecimen} />
        </div>
      </section>

      {/* Flowing Transition into Band 2: Illuminated Deep Optical Chamber */}
      <section
        id="cara-kerja"
        className="deep-optical-surface surface-deep relative w-full rounded-t-[28px] border-t border-white/15 py-16 text-[#F7F9FA] sm:rounded-t-[40px] lg:py-24"
        style={{
          boxShadow: '0 -24px 60px -24px rgba(9, 32, 38, 0.22)',
        }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Dua alur dalam satu lensa.
            </h2>
            <p className="font-mono text-xs text-[#9CC2CC]">
              SEL TUNGGAL · APUSAN MULTI-SEL
            </p>
          </motion.div>

          {/* Row A: Single Cell */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="mt-12 grid grid-cols-1 items-center gap-10 border-t border-white/12 pt-12 md:grid-cols-[0.92fr_1.08fr] md:gap-14"
          >
            <div className="flex flex-wrap items-center justify-center gap-8">
              <button
                type="button"
                onClick={() => onLaunchSpecimen('single', 'sample-parasitized')}
                className="group cursor-pointer text-center"
              >
                <div className="eyepiece-lens-dark mx-auto h-32 w-32 overflow-hidden rounded-full transition-shadow duration-200 group-hover:ring-2 group-hover:ring-[#FDA4AF]/60 sm:h-36 sm:w-36">
                  <img
                    src="/samples/parasitized.png"
                    alt="Contoh eritrosit Parasitized"
                    className="aperture-mask h-full w-full object-contain p-3.5"
                  />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#FDA4AF]">Parasitized</p>
              </button>

              <button
                type="button"
                onClick={() => onLaunchSpecimen('single', 'sample-uninfected')}
                className="group cursor-pointer text-center"
              >
                <div className="eyepiece-lens-dark mx-auto h-32 w-32 overflow-hidden rounded-full transition-shadow duration-200 group-hover:ring-2 group-hover:ring-[#6EE7B7]/60 sm:h-36 sm:w-36">
                  <img
                    src="/samples/uninfected.png"
                    alt="Contoh eritrosit Uninfected"
                    className="aperture-mask h-full w-full object-contain p-3.5"
                  />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#6EE7B7]">Uninfected</p>
              </button>
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-2xl font-bold text-white">
                Sel Tunggal · Grad-CAM
              </h3>
              <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-[#C4DDE4] sm:text-base">
                Skor <strong className="font-semibold text-white">Sigmoid</strong> dan peta panas{' '}
                <strong className="font-semibold text-white">Grad-CAM</strong> memetakan langsung area
                kromatin pemicu klasifikasi <strong className="font-semibold text-white">Parasitized</strong>.
              </p>

              {/* Calibrated Visual Sigmoid Scale */}
              <div className="mt-6 max-w-md">
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/12">
                  <div className="absolute inset-y-0 left-0 w-1/2 bg-[#FDA4AF]/75" />
                  <div className="absolute inset-y-0 right-0 w-1/2 bg-[#6EE7B7]/70" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[#B8D4DC] tabular-metric">
                  <span>0.00 Parasitized</span>
                  <span>Ambang 0.50</span>
                  <span>1.00 Uninfected</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Row B: Multi-Cell Smear */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="mt-14 grid grid-cols-1 items-center gap-10 border-t border-white/12 pt-12 md:grid-cols-[1.05fr_0.95fr] md:gap-14"
          >
            <div className="min-w-0 md:order-1">
              <h3 className="font-display text-2xl font-bold text-white">
                Apusan Multi-Sel · Watershed
              </h3>
              <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-[#C4DDE4] sm:text-base">
                <strong className="font-semibold text-white">Marker-Controlled Watershed</strong> memisahkan
                sel monolayer untuk menghitung rasio{' '}
                <strong className="font-semibold text-white">Parasitemia (%)</strong> beserta{' '}
                <strong className="font-semibold text-white">Grad-CAM</strong> tiap sel prioritas.
              </p>
              <button
                type="button"
                onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
                className="group mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#7DD3FC] transition-colors duration-150 hover:text-white sm:min-h-[38px]"
              >
                <span>Buka sampel apusan di ruang skrining</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="min-w-0 md:order-2">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-[#07191E] shadow-2xl">
                <SlideMicrometerTicks />
                <div className="bg-white p-2">
                  <img
                    src="/samples/smear_sample.jpg"
                    alt="Contoh mikrograf apusan darah tipis monolayer"
                    className="block h-auto w-full rounded object-cover"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Band 3: Calm Open Specification Ledger & Tactile Specimen Launchers */}
      <section
        id="spesifikasi"
        className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16"
        >
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1D22]">
              Spesifikasi Model
            </h2>

            <dl className="mt-6 divide-y divide-[#0F1D22]/[0.08] border-y border-[#0F1D22]/[0.08] text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="text-[#445860]">Klasifikasi</dt>
                <dd className="font-semibold text-[#0F1D22]">MobileNetV2 (224×224)</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="text-[#445860]">Akurasi Validasi</dt>
                <dd className="tabular-metric font-mono text-sm font-medium text-[#0F1D22]">
                  94,57%
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="text-[#445860]">Explainability</dt>
                <dd className="font-semibold text-[#0F1D22]">Grad-CAM (Parasitized)</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="text-[#445860]">Segmentasi</dt>
                <dd className="font-semibold text-[#0F1D22]">Marker-Controlled Watershed</dd>
              </div>
            </dl>
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1D22]">
              Uji Cepat Spesimen
            </h2>

            <div className="mt-6 divide-y divide-[#0F1D22]/[0.08] border-y border-[#0F1D22]/[0.08]">
              {HERO_SPECIMENS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLaunchSpecimen(item.mode, item.id)}
                  className="group flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors duration-150 hover:text-[#0E7490]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`h-11 w-11 shrink-0 overflow-hidden border border-[#0F1D22]/[0.1] ${
                        item.kind === 'single'
                          ? 'rounded-full bg-[#091317] p-1'
                          : 'rounded-lg bg-white p-0.5'
                      }`}
                    >
                      <img
                        src={item.url}
                        alt=""
                        aria-hidden="true"
                        className={`h-full w-full object-contain ${
                          item.kind === 'single' ? 'aperture-mask' : ''
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#0F1D22] transition-colors group-hover:text-[#0E7490]">
                        {item.label}
                      </span>
                      <span className="block truncate text-xs text-[#445860]">{item.tag}</span>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#0E7490] transition-transform duration-150 group-hover:translate-x-1"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
