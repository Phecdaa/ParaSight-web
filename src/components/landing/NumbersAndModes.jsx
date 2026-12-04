import { useRef } from 'react';
import { useInView } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import AnimatedNumber from '../AnimatedNumber.jsx';
import MagneticButton from '../MagneticButton.jsx';
import KineticWord from './KineticWord.jsx';

export default function NumbersAndModes({ onEnterWorkspace, onLaunchSpecimen }) {
  const numRef = useRef(null);
  const numInView = useInView(numRef, { once: true, amount: 0.35 });

  return (
    <section className="bg-[#F5F5F2] pb-20 pt-20 sm:pb-28 sm:pt-28">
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
        <dl className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
          <div className="border-t border-black/[0.09] pt-4">
            <dt className="font-mono text-[11px] text-[#6E7178]">explainability</dt>
            <dd className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
              Grad-CAM
            </dd>
          </div>
          <div className="border-t border-black/[0.09] pt-4">
            <dt className="font-mono text-[11px] text-[#6E7178]">segmentasi multi-sel</dt>
            <dd className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
              Watershed
            </dd>
          </div>
          <div className="border-t border-black/[0.09] pt-4">
            <dt className="font-mono text-[11px] text-[#6E7178]">prototipe riset</dt>
            <dd className="mt-1.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
              SDG-3
            </dd>
          </div>
        </dl>

        {/* Two Tactile Mode Tiles */}
        <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-2">
          <button
            type="button"
            onClick={() => onLaunchSpecimen('single', 'sample-parasitized')}
            className="group flex min-h-[360px] cursor-pointer flex-col justify-between rounded-[28px] bg-[#ECECE8] p-8 text-left transition-colors duration-200 hover:bg-[#E4E4DF] sm:p-10"
          >
            <div className="flex flex-1 items-center justify-center py-4">
              <div className="specimen-disc h-[200px] w-[200px] overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-1 sm:h-[220px] sm:w-[220px]">
                <img
                  src="/samples/parasitized.png"
                  alt="Mode Sel tunggal"
                  className="aperture-mask h-full w-full object-contain p-[5%]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <h3 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#0B0C0E]">
                Sel tunggal
              </h3>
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
            className="group flex min-h-[360px] cursor-pointer flex-col justify-between rounded-[28px] bg-[#ECECE8] p-8 text-left transition-colors duration-200 hover:bg-[#E4E4DF] sm:p-10"
          >
            <div className="flex flex-1 items-center justify-center py-4">
              <div className="print-frame w-full max-w-[280px] transition-transform duration-300 ease-out group-hover:-translate-y-1">
                <img
                  src="/samples/smear_sample.jpg"
                  alt="Mode Apusan multi-sel"
                  className="aspect-[507/397] w-full rounded-[2px] object-cover"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <h3 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#0B0C0E]">
                Apusan multi-sel
              </h3>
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
        </div>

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
