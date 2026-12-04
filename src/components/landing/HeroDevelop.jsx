import { Suspense, lazy, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ChevronDown } from 'lucide-react';
import TopographicBackdrop from './TopographicBackdrop.jsx';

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

function ScrollZoomHero() {
  const wrapperRef = useRef(null);
  const scanProgressRef = useRef(0);
  const [developed, setDeveloped] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const mapped = Math.max(0, Math.min(1, (latest - 0.08) / 0.68));
    scanProgressRef.current = mapped;
    const next = latest >= 0.36;
    setDeveloped((prev) => (prev === next ? prev : next));
  });

  // Lando-style kinetic gate split of foreground Para + Sight while 3D camera zooms in
  const leftWordX = useTransform(scrollYProgress, [0.02, 0.38], ['0vw', '-24vw']);
  const rightWordX = useTransform(scrollYProgress, [0.02, 0.38], ['0vw', '24vw']);
  const wordScale = useTransform(scrollYProgress, [0.02, 0.38], [1, 1.3]);
  const wordOpacity = useTransform(scrollYProgress, [0.04, 0.34], [1, 0]);

  // Full-bleed 3D stage fades softly only near exit while camera dollies in
  const heroExitOpacity = useTransform(scrollYProgress, [0.86, 1], [1, 0.45]);
  const shadowScale = useTransform(scrollYProgress, [0, 0.78], [0.95, 1.32]);
  const shadowOpacity = useTransform(scrollYProgress, [0, 0.78, 1], [0.82, 0.95, 0.45]);

  return (
    <div ref={wrapperRef} className="relative h-[195vh] lg:h-[250vh]">
      <div className="porcelain-stage-bg sticky top-[49px] flex h-[calc(100svh-49px)] flex-col justify-between overflow-hidden px-4 pb-5 pt-4 sm:top-[57px] sm:h-[calc(100svh-57px)] sm:px-8 sm:pb-6 sm:pt-5">
        <TopographicBackdrop scrollYProgress={scrollYProgress} />

        {/* Full-bleed edge-to-edge Interactive 3D Erythrocyte & Scanner Lens */}
        <motion.div
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
          style={{ opacity: heroExitOpacity, willChange: 'opacity' }}
          className="pointer-events-none absolute inset-0 z-10"
        >
          <Suspense fallback={<HeroFallbackVisual />}>
            <HeroSculpture3D scanProgressRef={scanProgressRef} />
          </Suspense>
        </motion.div>

        {/* Subtle Architectural Telemetry Corners (No body prose, no duplicate CTA buttons) */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] text-[#6E7178] sm:text-[11px]">
          <span>01 // OPTIK AI</span>
          <span>YOLOv8n · MOBILENETV2</span>
        </div>

        {/* Center Stage: Textured studio shadow + Foreground "ParaSight" in front */}
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center justify-center">
          {/* Studio Grounded Shadow Glow */}
          <motion.div
            aria-hidden="true"
            style={{ scale: shadowScale, opacity: shadowOpacity, willChange: 'transform, opacity' }}
            className="sculpture-studio-shadow pointer-events-none absolute h-[340px] w-[340px] rounded-full sm:h-[540px] sm:w-[540px]"
          />

          {/* Monumental Foreground Wordmark IN FRONT OF 3D object; splits & reveals zoom on scroll */}
          <h1
            aria-label="ParaSight"
            className="hero-front-word pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 select-none items-center justify-center font-display text-[clamp(3.6rem,14vw,12.5rem)] font-semibold leading-[0.86] tracking-[-0.06em] text-[#0B0C0E]"
          >
            <motion.span
              aria-hidden="true"
              style={{ x: leftWordX, scale: wordScale, opacity: wordOpacity, willChange: 'transform, opacity' }}
              className="inline-block"
            >
              Para
            </motion.span>
            <motion.span
              aria-hidden="true"
              style={{ x: rightWordX, scale: wordScale, opacity: wordOpacity, willChange: 'transform, opacity' }}
              className="inline-block"
            >
              Sight
            </motion.span>
          </h1>
        </div>

        {/* Bottom Telemetry Bar */}
        <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 border-t border-black/[0.09] pt-3.5 sm:gap-3 sm:pt-4">
          <span className="tabular-metric hidden whitespace-nowrap font-mono text-[11px] text-[#6E7178] sm:inline">
            Zoom optik · Scroll
          </span>
          <span className="tabular-metric whitespace-nowrap font-mono text-[11px] text-[#6E7178] sm:hidden">
            Zoom
          </span>

          <div
            aria-live="polite"
            className="inline-flex min-h-[28px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.09] bg-white px-3 py-1 font-mono text-[10px] font-medium text-[#0B0C0E] shadow-sm sm:gap-2 sm:px-3.5 sm:text-[11px]"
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
            <span>Cerita</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

function ReducedMotionHero() {
  return (
    <div className="porcelain-stage-bg relative flex min-h-[calc(100svh-56px)] flex-col justify-between overflow-hidden px-4 pb-6 pt-5 sm:px-8 sm:pt-6">
      <TopographicBackdrop />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] text-[#6E7178] sm:text-[11px]">
        <span>01 // OPTIK AI</span>
        <span>YOLOv8n · MOBILENETV2</span>
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center justify-center">
        <div
          aria-hidden="true"
          className="sculpture-studio-shadow pointer-events-none absolute h-[320px] w-[320px] rounded-full sm:h-[480px] sm:w-[480px]"
        />
        <div className="relative z-10 h-[min(320px,80vw)] w-[min(320px,80vw)] sm:h-[min(480px,60vh)] sm:w-[min(480px,60vh)]">
          <HeroFallbackVisual />
        </div>
        <h1 className="hero-front-word pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 select-none text-center font-display text-[clamp(3.6rem,14vw,12.5rem)] font-semibold leading-[0.86] tracking-[-0.06em] text-[#0B0C0E]">
          ParaSight
        </h1>
      </div>

      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-t border-black/[0.09] pt-4">
        <span className="font-mono text-[11px] text-[#6E7178]">Panggung 3D Bio-Art</span>
        <a
          href="#cerita"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6E7178] hover:text-[#0B0C0E]"
        >
          <span>Cerita</span>
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default function HeroDevelop() {
  const reduced = useReducedMotion();

  return (
    <section aria-label="ParaSight Hero" className="relative bg-[#F5F5F2]">
      {!reduced ? <ScrollZoomHero /> : <ReducedMotionHero />}
    </section>
  );
}
