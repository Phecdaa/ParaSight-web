import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber.jsx';
import MagneticButton from '../MagneticButton.jsx';
import KineticWord from './KineticWord.jsx';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export default function NumbersAndModes({ onEnterWorkspace, onLaunchSpecimen }) {
  const numRef = useRef(null);
  const numInView = useInView(numRef, { once: true, amount: 0.35 });

  return (
    <section className="porcelain-stage-bg relative z-30 -mt-10 rounded-t-[36px] pb-20 pt-20 shadow-[0_-28px_64px_-24px_rgba(11,12,14,0.14)] sm:-mt-14 sm:rounded-t-[52px] sm:pb-28 sm:pt-28">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
        {/* Monumental Validation Figure */}
        <div ref={numRef} className="text-left">
          <p className="tabular-metric font-display text-[clamp(5rem,16vw,15rem)] font-extralight leading-none tracking-[-0.06em] text-[#0B0C0E]">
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
          <p className="mt-3 font-mono text-xs text-[#6E7178]">
            akurasi validasi · MobileNetV2
          </p>
        </div>

        {/* Three Hairline-Topped Facts (Compact 3-col strip on both mobile and desktop) */}
        <motion.dl
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="mt-12 grid grid-cols-3 gap-3 sm:mt-16 sm:gap-8"
        >
          <div className="border-t border-black/[0.09] pt-3.5 sm:pt-4">
            <dt className="font-mono text-[10px] text-[#6E7178] sm:text-[11px]">deteksi multi-sel</dt>
            <dd className="mt-1 font-display text-lg font-medium tracking-[-0.02em] text-[#0B0C0E] sm:mt-1.5 sm:text-2xl">
              YOLOv8n
            </dd>
          </div>
          <div className="border-t border-black/[0.09] pt-3.5 sm:pt-4">
            <dt className="font-mono text-[10px] text-[#6E7178] sm:text-[11px]">explainable AI</dt>
            <dd className="mt-1 font-display text-lg font-medium tracking-[-0.02em] text-[#0B0C0E] sm:mt-1.5 sm:text-2xl">
              Grad-CAM
            </dd>
          </div>
          <div className="border-t border-black/[0.09] pt-3.5 sm:pt-4">
            <dt className="font-mono text-[10px] text-[#6E7178] sm:text-[11px]">prototipe riset</dt>
            <dd className="mt-1 font-display text-lg font-medium tracking-[-0.02em] text-[#0B0C0E] sm:mt-1.5 sm:text-2xl">
              SDG-3
            </dd>
          </div>
        </motion.dl>

        {/* Two Tactile 3D Bio-Art Mode Portal Cards */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <button
            type="button"
            onClick={() => onLaunchSpecimen('single', 'sample-parasitized')}
            className="group flex min-h-[380px] cursor-pointer flex-col justify-between rounded-[28px] bg-[#ECECE8] p-8 text-left transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#E4E4DF] hover:shadow-[0_24px_56px_-24px_rgba(11,12,14,0.2)] sm:p-10"
          >
            <div className="flex flex-1 items-center justify-center py-3">
              <div className="h-[210px] w-[210px] overflow-hidden rounded-full transition-transform duration-300 ease-out group-hover:-translate-y-1 sm:h-[232px] sm:w-[232px]">
                <img
                  src="/visuals/mode-single-3d.webp"
                  alt="Ilustrasi 3D eritrosit dalam diafragma optik untuk mode Sel tunggal"
                  draggable={false}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#0B0C0E]">
                  Sel tunggal
                </h3>
                <p className="mt-1.5 max-w-[34ch] text-[13px] leading-relaxed text-[#3A3D42]">
                  Inspeksi mendalam satu eritrosit dengan MobileNetV2 &amp; peta fokus Grad-CAM.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B0C0E] text-white"
              >
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
            className="group flex min-h-[380px] cursor-pointer flex-col justify-between rounded-[28px] bg-[#ECECE8] p-8 text-left transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#E4E4DF] hover:shadow-[0_24px_56px_-24px_rgba(11,12,14,0.2)] sm:p-10"
          >
            <div className="flex flex-1 items-center justify-center py-3">
              <div className="w-full max-w-[296px] overflow-hidden rounded-2xl transition-transform duration-300 ease-out group-hover:-translate-y-1">
                <img
                  src="/visuals/mode-smear-3d.webp"
                  alt="Ilustrasi 3D preparat kaca multi-sel untuk mode Apusan multi-sel"
                  draggable={false}
                  className="aspect-[4/3] w-full object-contain"
                />
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#0B0C0E]">
                  Apusan multi-sel
                </h3>
                <p className="mt-1.5 max-w-[36ch] text-[13px] leading-relaxed text-[#3A3D42]">
                  Deteksi serentak puluhan sel dengan sinergi YOLOv8n, MobileNetV2 &amp; estimasi
                  parasitemia.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B0C0E] text-white"
              >
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </span>
            </div>
          </button>
        </motion.div>

        {/* Architectural Dark-Ink Bento Finale Card (Zero dead space beneath 2 Mode Portals) */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="relative mt-6 overflow-hidden rounded-[28px] bg-[#0B0C0E] p-8 text-[#F5F5F2] shadow-[0_28px_64px_-28px_rgba(11,12,14,0.45)] sm:p-12 lg:p-14"
        >
          {/* Ambient Crimson Depth Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 88% 85%, rgba(179, 36, 95, 0.28), transparent 55%)',
            }}
          />

          {/* Subtle Topographic Optical Rings */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 400"
            fill="none"
            className="pointer-events-none absolute -right-12 top-1/2 h-[140%] w-auto -translate-y-1/2 select-none"
          >
            <circle cx="360" cy="200" r="190" stroke="rgba(245, 245, 242, 0.07)" strokeWidth="1" />
            <circle cx="360" cy="200" r="130" stroke="rgba(245, 245, 242, 0.08)" strokeWidth="1" />
            <circle
              cx="360"
              cy="200"
              r="72"
              stroke="rgba(179, 36, 95, 0.24)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 sm:text-[11px]">
            <span>03 // LABORATORIUM OPTIK</span>
            <span className="hidden sm:inline">YOLOv8n · MOBILENETV2 · GRAD-CAM</span>
          </div>

          <div className="relative z-10 mt-10 flex flex-col items-start justify-between gap-8 sm:mt-14 md:flex-row md:items-end">
            <div>
              <h2 className="font-condensed text-[clamp(4.5rem,11vw,8.5rem)] font-bold uppercase leading-[0.84] tracking-[-0.02em] text-white">
                <KineticWord text="MULAI." />
              </h2>
              <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-white/65">
                Uji langsung spesimen referensi atau unggah citra apusan darah di ruang instrumen
                interaktif.
              </p>
            </div>

            <MagneticButton
              onClick={onEnterWorkspace}
              className="group inline-flex min-h-[50px] w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#F5F5F2] px-6 text-sm font-medium text-[#0B0C0E] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.985] sm:w-auto"
            >
              <span>Masuk laboratorium</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
