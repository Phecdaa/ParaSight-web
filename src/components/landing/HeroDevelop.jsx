import { Suspense, lazy, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import MagneticButton from '../MagneticButton.jsx';
import KineticWord from './KineticWord.jsx';

const HeroSculpture3D = lazy(() => import('./HeroSculpture3D.jsx'));
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

function HeroFallbackVisual() {
  return (
    <img
      src="/visuals/hero-cell-3d.webp"
      alt="Patung eritrosit 3D bikonkaf translusen dan lensa pemindai optik ParaSight"
      draggable={false}
      className="h-full w-full select-none object-contain"
    />
  );
}

function DesktopScrollHero({ onEnterWorkspace, onLaunchSpecimen }) {
  const wrapperRef = useRef(null);
  const scanProgressRef = useRef(0);
  const [developed, setDeveloped] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const mapped = Math.max(0, Math.min(1, (latest - 0.12) / 0.6));
    scanProgressRef.current = mapped;
    const next = latest >= 0.42;
    setDeveloped((prev) => (prev === next ? prev : next));
  });

  const stageScale = useTransform(scrollYProgress, [0, 0.72], [1, 1.09]);
  const wordY = useTransform(scrollYProgress, [0.3, 1], ['0vh', '-6vh']);
  const wordOpacity = useTransform(scrollYProgress, [0.3, 1], [1, 0.2]);

  return (
    <div ref={wrapperRef} className="relative h-[210vh] bg-[#F5F5F2]">
      <div className="sticky top-[57px] flex h-[calc(100vh-57px)] flex-col justify-between overflow-hidden px-8 pb-6 pt-6">
        {/* Top Row: Quiet Caption Left + CTAs Right */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-start justify-between gap-6">
          <p className="max-w-[28ch] text-[15px] leading-snug text-[#3A3D42]">
            Skrining malaria berbasis AI — menyingkap jejak parasit yang tersembunyi di balik sel.
          </p>

          <div className="flex shrink-0 items-center gap-3">
            <MagneticButton onClick={onEnterWorkspace} className="btn-ink group">
              <span>Mulai skrining</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </MagneticButton>

            <button
              type="button"
              onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
              className="btn-ghost"
            >
              Coba apusan
            </button>
          </div>
        </div>

        {/* Center Stage: Real-Time 3D Bio-Art overlapping top edge of bottom-anchored Giant Word */}
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-end pb-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
            className="relative z-10 -mb-[48px] flex items-center justify-center"
          >
            <motion.div
              style={{
                scale: stageScale,
                width: 'min(460px, 50vh)',
                height: 'min(460px, 50vh)',
                willChange: 'transform',
              }}
              className="relative"
            >
              <Suspense fallback={<HeroFallbackVisual />}>
                <HeroSculpture3D scanProgressRef={scanProgressRef} />
              </Suspense>
            </motion.div>
          </motion.div>

          {/* Bottom-anchored Giant Word */}
          <motion.h1
            style={{ y: wordY, opacity: wordOpacity, willChange: 'transform, opacity' }}
            className="relative z-0 select-none text-center font-display text-[clamp(4.75rem,15.5vw,14.5rem)] font-semibold leading-[0.82] tracking-[-0.06em] text-[#0B0C0E]"
          >
            <KineticWord text="ParaSight" immediate />
          </motion.h1>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-t border-black/[0.09] pt-4">
          <span className="tabular-metric font-mono text-[11px] text-[#6E7178]">
            Panggung 3D Interaktif
          </span>

          <div
            aria-live="polite"
            className="inline-flex min-h-[28px] items-center gap-2 rounded-full border border-black/[0.09] bg-white px-3.5 py-1 font-mono text-[11px] font-medium text-[#0B0C0E] shadow-sm"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                developed ? 'bg-[#B3245F]' : 'bg-[#0B0C0E]'
              }`}
              aria-hidden="true"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={developed ? 'scan' : 'idle'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                {developed ? 'Pindai AI aktif · Jejak parasit' : 'Observasi optik'}
              </motion.span>
            </AnimatePresence>
          </div>

          <a
            href="#cerita"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6E7178] transition-colors duration-150 hover:text-[#0B0C0E]"
          >
            <span>Gulir</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

function StaticHero({ onEnterWorkspace, onLaunchSpecimen, reduced }) {
  const [showScan, setShowScan] = useState(false);

  return (
    <div className="flex min-h-[calc(100svh-56px)] flex-col justify-between bg-[#F5F5F2] px-4 pb-5 pt-5 sm:px-8 sm:pb-8 sm:pt-8">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-between gap-4 text-center">
        <p className="max-w-[30ch] text-[15px] leading-snug text-[#3A3D42]">
          Skrining malaria berbasis AI — menyingkap jejak parasit yang tersembunyi di balik sel.
        </p>

        <div className="flex flex-col items-center">
          <div className="relative h-[240px] w-[240px] sm:h-[280px] sm:w-[280px]">
            {reduced ? (
              <HeroFallbackVisual />
            ) : (
              <Suspense fallback={<HeroFallbackVisual />}>
                <HeroSculpture3D staticProgress={showScan ? 1 : 0} />
              </Suspense>
            )}
          </div>

          {!reduced && (
            <div
              role="tablist"
              aria-label="Mode visual 3D hero"
              className="mt-3 inline-flex items-center rounded-full border border-black/[0.09] bg-[#ECECE8] p-0.5"
            >
              {[
                { key: false, label: 'Sel Utuh' },
                { key: true, label: 'Pindai AI' },
              ].map((tab) => {
                const active = showScan === tab.key;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setShowScan(tab.key)}
                    className={`min-h-[36px] cursor-pointer rounded-full px-4 font-mono text-xs font-medium transition-colors duration-150 ${
                      active ? 'bg-[#0B0C0E] text-white' : 'text-[#6E7178] hover:text-[#0B0C0E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onEnterWorkspace} className="btn-ink group">
            <span>Mulai skrining</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
            className="btn-ghost"
          >
            Coba apusan
          </button>
        </div>

        <h1 className="w-full select-none font-display text-[clamp(3.75rem,17vw,12rem)] font-semibold leading-[0.84] tracking-[-0.06em] text-[#0B0C0E]">
          ParaSight
        </h1>
      </div>
    </div>
  );
}

export default function HeroDevelop({ onEnterWorkspace, onLaunchSpecimen }) {
  const reduced = useReducedMotion();

  return (
    <section aria-label="ParaSight Hero" className="relative bg-[#F5F5F2]">
      {!reduced ? (
        <>
          <div className="hidden lg:block">
            <DesktopScrollHero
              onEnterWorkspace={onEnterWorkspace}
              onLaunchSpecimen={onLaunchSpecimen}
            />
          </div>
          <div className="lg:hidden">
            <StaticHero
              onEnterWorkspace={onEnterWorkspace}
              onLaunchSpecimen={onLaunchSpecimen}
              reduced={false}
            />
          </div>
        </>
      ) : (
        <StaticHero
          onEnterWorkspace={onEnterWorkspace}
          onLaunchSpecimen={onLaunchSpecimen}
          reduced
        />
      )}
    </section>
  );
}
