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

        {/* Three Hairline-Topped Facts */}
        <motion.dl
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8"
        >
          <div className="border-t border-black/[0.09] pt-4">
            <dt className="font-mono text-[11px] text-[#6E7178]">deteksi multi-sel</dt>
            <dd className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
              YOLOv8n
            </dd>
          </div>
          <div className="border-t border-black/[0.09] pt-4">
            <dt className="font-mono text-[11px] text-[#6E7178]">explainable AI</dt>
            <dd className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
              Grad-CAM
            </dd>
          </div>
          <div className="border-t border-black/[0.09] pt-4">
            <dt className="font-mono text-[11px] text-[#6E7178]">prototipe riset</dt>
            <dd className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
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

        {/* Quiet Closing Invitation */}
        <div className="mt-24 flex flex-wrap items-end justify-between gap-6 border-t border-black/[0.09] pt-14 sm:mt-28">
          <h2 className="font-display text-[clamp(4rem,12vw,9.5rem)] font-semibold leading-[0.84] tracking-[-0.06em] text-[#0B0C0E]">
            <KineticWord text="Mulai." />
          </h2>

          <MagneticButton onClick={onEnterWorkspace} className="btn-ink group">
            <span>Masuk laboratorium</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
