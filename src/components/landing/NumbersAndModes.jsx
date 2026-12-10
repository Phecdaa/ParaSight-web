import { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber.jsx';
import MagneticButton from '../MagneticButton.jsx';
import KineticWord from './KineticWord.jsx';

const EASE_OUT_EXPO = [0.23, 1, 0.32, 1];

export default function NumbersAndModes({ onEnterWorkspace, onLaunchSpecimen }) {
  const reduced = useReducedMotion();
  const sheetRef = useRef(null);
  const numRef = useRef(null);
  const numInView = useInView(numRef, { once: true, amount: 0.35 });

  // Scroll-scrubbed architectural reveal: Precision Porcelain sheet expands cleanly from
  // a framed architectural inset inside Obsidian #0B0C0E to full-bleed edge-to-edge.
  const { scrollYProgress: sheetScroll } = useScroll({
    target: sheetRef,
    offset: ['start 92%', 'start 32%'],
  });
  const sheetClip = useTransform(
    sheetScroll,
    [0, 1],
    ['inset(0% 4.5% 0% 4.5%)', 'inset(0% 0% 0% 0%)']
  );

  return (
    <section aria-labelledby="modes-heading" className="relative z-30 bg-[#0B0C0E] text-ink">
      {/* ACT III: Precision Porcelain — Scroll-Expanding Architectural Sheet over Obsidian */}
      <motion.div
        ref={sheetRef}
        style={reduced ? undefined : { clipPath: sheetClip }}
        className="bg-[#F5F5F2] text-ink"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 pb-20 pt-16 sm:px-10 sm:pb-28 sm:pt-24">
          <div className="mb-10 flex items-center justify-between border-b border-black/[0.12] pb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
            <span>04 — VALIDASI &amp; ARSITEKTUR</span>
            <span className="hidden sm:inline">NIH MALARIA DATASET · PRECISION PORCELAIN</span>
          </div>
        {/* Monumental Validation Figure + Architectural Spec Grid */}
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div ref={numRef} className="lg:col-span-7">
            <p className="tabular-metric font-display text-[clamp(4.75rem,14.5vw,13.5rem)] font-light leading-[0.9] tracking-[-0.045em] text-ink">
              {numInView ? (
                <AnimatedNumber
                  value={94.57}
                  decimals={2}
                  decimalSeparator=","
                  suffix="%"
                  duration={0.75}
                />
              ) : (
                '94,57%'
              )}
            </p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
              Akurasi validasi · MobileNetV2 · NIH Malaria Dataset
            </p>
          </div>

          <motion.dl
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-2 gap-x-8 gap-y-6 lg:col-span-5"
          >
            <div className="border-t border-black/[0.14] pt-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Deteksi Apusan
              </dt>
              <dd className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-ink">
                YOLOv8n
              </dd>
            </div>
            <div className="border-t border-black/[0.14] pt-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Klasifikasi Sel
              </dt>
              <dd className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-ink">
                MobileNetV2
              </dd>
            </div>
            <div className="border-t border-black/[0.14] pt-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Transparansi
              </dt>
              <dd className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-ink">
                Grad-CAM
              </dd>
            </div>
            <div className="border-t border-black/[0.14] pt-3.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Fokus Riset
              </dt>
              <dd className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-ink">
                SDG-3
              </dd>
            </div>
          </motion.dl>
        </div>

        {/* Section Header for Mode Portals */}
        <div className="mt-24 flex flex-col justify-between gap-2 pb-6 sm:flex-row sm:items-end">
          <h2
            id="modes-heading"
            className="font-condensed text-[clamp(2rem,4vw,3.25rem)] font-bold uppercase leading-[0.94] tracking-[-0.02em] text-ink"
          >
            Dua Mode Pemeriksaan
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
            Pilih spesimen referensi untuk langsung diuji
          </p>
        </div>

        {/* Interactive Editorial Catalog Rows (landonorris.com inspired — zero raw boxes) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="divide-y divide-black/[0.12] border-y border-black/[0.12]"
        >
          {[
            {
              num: '01',
              mode: 'single',
              sampleId: 'sample-parasitized',
              title: 'Sel Tunggal',
              meta: 'MobileNetV2 · Sumbu Sigmoid · Komparator Grad-CAM',
              desc: 'Klasifikasi satu potongan eritrosit dengan verifikasi peta panas aktivasi.',
              preview: '/samples/parasitized_gradcam.png',
              previewAlt: 'Pratinjau Grad-CAM sel tunggal',
              roundPreview: true,
            },
            {
              num: '02',
              mode: 'smear',
              sampleId: 'sample-smear',
              title: 'Apusan Multi-Sel',
              meta: 'YOLOv8n · Estimasi Parasitemia · Grad-CAM Per Sel',
              desc: 'Deteksi serentak puluhan eritrosit pada bidang pandang apusan darah tipis.',
              preview: '/samples/smear_sample.jpg',
              previewAlt: 'Pratinjau apusan darah tipis',
              roundPreview: false,
            },
          ].map((row) => (
            <button
              key={row.num}
              type="button"
              onClick={() => onLaunchSpecimen(row.mode, row.sampleId)}
              className="group relative flex w-full cursor-pointer flex-col gap-5 py-8 text-left transition-[background-color,transform] duration-200 hover:bg-black/[0.025] active:scale-[0.99] sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-11"
            >
              <div className="flex items-baseline gap-5 sm:gap-8">
                <span className="tabular-metric font-mono text-xs font-medium text-giemsa">
                  {row.num}
                </span>
                <div>
                  <h3 className="font-condensed text-[clamp(2.5rem,5vw,4.25rem)] font-bold uppercase leading-[0.9] tracking-[-0.02em] text-ink transition-transform duration-200 ease-out group-hover:translate-x-1.5">
                    {row.title}
                  </h3>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                    {row.meta}
                  </p>
                  <p className="mt-1.5 max-w-[44ch] text-sm text-graphite">{row.desc}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-6 sm:justify-end">
                {/* Subtle hover optical preview (fine-pointer desktop) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden h-20 w-28 items-center justify-center overflow-hidden rounded-xl border border-black/[0.1] bg-[#0B0C0E] p-1.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:scale-100 group-hover:opacity-100 lg:flex lg:scale-95"
                >
                  <img
                    src={row.preview}
                    alt=""
                    width={112}
                    height={80}
                    loading="lazy"
                    className={
                      row.roundPreview
                        ? 'h-16 w-16 rounded-full object-contain'
                        : 'h-full w-full rounded-lg object-cover'
                    }
                  />
                </div>

                <span
                  aria-hidden="true"
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black/[0.14] bg-white text-ink transition-[background-color,color,border-color,transform] duration-200 group-hover:border-ink group-hover:bg-ink group-hover:text-porcelain"
                >
                  <ArrowUpRight
                    className="h-5 w-5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.85}
                  />
                </span>
              </div>
            </button>
          ))}
        </motion.div>
        </div>
      </motion.div>

      {/* Full-Bleed Edge-to-Edge Obsidian Finale -> Seamless Lead-In to Darkroom Laboratory */}
      <div
        data-header-theme="dark"
        className="relative w-full overflow-hidden bg-[#0B0C0E] text-porcelain"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 82% 72%, rgba(179, 36, 95, 0.22), transparent 52%)',
          }}
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 800 500"
          fill="none"
          className="pointer-events-none absolute -right-16 top-1/2 h-[135%] w-auto -translate-y-1/2 select-none"
        >
          <circle cx="480" cy="250" r="230" stroke="rgba(245, 245, 242, 0.06)" strokeWidth="1" />
          <circle cx="480" cy="250" r="155" stroke="rgba(245, 245, 242, 0.08)" strokeWidth="1" />
          <circle
            cx="480"
            cy="250"
            r="84"
            stroke="rgba(179, 36, 95, 0.34)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <line x1="250" y1="250" x2="710" y2="250" stroke="rgba(245, 245, 242, 0.04)" strokeWidth="1" />
          <line x1="480" y1="20" x2="480" y2="480" stroke="rgba(245, 245, 242, 0.04)" strokeWidth="1" />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-28">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.1] pb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">
            <span>RUANG INSTRUMEN OPTIK</span>
            <span className="hidden sm:inline">YOLOv8n · MOBILENETV2 · GRAD-CAM</span>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-10 md:mt-16 md:flex-row md:items-end">
            <div>
              <h2 className="font-condensed text-[clamp(4rem,11.5vw,9.5rem)] font-bold uppercase leading-[0.84] tracking-[-0.025em] text-porcelain">
                <KineticWord text="LABORATORIUM." />
              </h2>
              <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-white/65">
                Unggah citra apusan darah atau pilih spesimen referensi untuk memulai pemeriksaan.
              </p>
            </div>

            <MagneticButton
              onClick={onEnterWorkspace}
              className="group inline-flex min-h-[52px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full bg-porcelain px-7 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] sm:w-auto"
            >
              <span>Buka instrumen</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                strokeWidth={2}
                aria-hidden="true"
              />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
