import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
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

/**
 * Shared synchronized PARASIGHT wordmark layer used for both the solid back layer (z-[8])
 * and the crisp outline front layer (z-20) so the 3D erythrocyte physically pierces the text.
 */
function DualDepthWordmark({
  variant,
  wordParallaxX,
  wordParallaxY,
  leftWordX,
  rightWordX,
  wordScale,
  wordOpacity,
}) {
  const isOutline = variant === 'outline';
  const Tag = isOutline ? 'div' : 'h1';

  return (
    <div
      aria-hidden={isOutline ? 'true' : undefined}
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
        isOutline ? 'z-20' : 'z-[8]'
      }`}
    >
      <motion.div style={{ x: wordParallaxX, y: wordParallaxY, willChange: 'transform' }}>
        <Tag
          aria-label={isOutline ? undefined : 'ParaSight'}
          className={`flex select-none items-center justify-center font-condensed text-[clamp(4.75rem,18vw,16.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.02em] ${
            isOutline ? 'hero-word-outline' : 'text-[#0B0C0E]'
          }`}
        >
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.78, ease: EASE_OUT_EXPO }}
            style={{
              x: leftWordX,
              scale: wordScale,
              opacity: wordOpacity,
              willChange: 'transform, opacity',
            }}
            className="inline-block"
          >
            PARA
          </motion.span>
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.82, delay: 0.06, ease: EASE_OUT_EXPO }}
            style={{
              x: rightWordX,
              scale: wordScale,
              opacity: wordOpacity,
              willChange: 'transform, opacity',
            }}
            className="inline-block"
          >
            SIGHT
          </motion.span>
        </Tag>
      </motion.div>
    </div>
  );
}

function ScrollZoomHero() {
  const wrapperRef = useRef(null);
  const scanProgressRef = useRef(0);
  const [developed, setDeveloped] = useState(false);
  const [manualScan, setManualScan] = useState(false);

  // Subtle stereoscopic counter-parallax on synchronized back+front wordmark layers
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const wordParallaxX = useSpring(rawMouseX, { stiffness: 120, damping: 20, mass: 0.5 });
  const wordParallaxY = useSpring(rawMouseY, { stiffness: 120, damping: 20, mass: 0.5 });

  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      rawMouseX.set(-nx * 14);
      rawMouseY.set(-ny * 8);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [rawMouseX, rawMouseY]);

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

  // Lando-style kinetic gate split of PARA + SIGHT while 3D camera zooms in
  const leftWordX = useTransform(scrollYProgress, [0.02, 0.38], ['0vw', '-24vw']);
  const rightWordX = useTransform(scrollYProgress, [0.02, 0.38], ['0vw', '24vw']);
  const wordScale = useTransform(scrollYProgress, [0.02, 0.38], [1, 1.24]);
  const wordOpacity = useTransform(scrollYProgress, [0.04, 0.34], [1, 0]);

  const heroExitOpacity = useTransform(scrollYProgress, [0.86, 1], [1, 0.45]);
  const shadowScale = useTransform(scrollYProgress, [0, 0.78], [0.95, 1.32]);
  const shadowOpacity = useTransform(scrollYProgress, [0, 0.78, 1], [0.82, 0.95, 0.45]);

  const isScanActive = developed || manualScan;

  return (
    <div ref={wrapperRef} className="relative h-[195vh] lg:h-[250vh]">
      <div className="porcelain-stage-bg sticky top-[60px] flex h-[calc(100svh-60px)] flex-col justify-between overflow-hidden px-4 pb-5 pt-4 sm:top-[65px] sm:h-[calc(100svh-65px)] sm:px-8 sm:pb-6 sm:pt-5">
        <TopographicBackdrop scrollYProgress={scrollYProgress} />

        {/* Studio Grounded Shadow Glow (z-[5], behind solid text & 3D sculpture) */}
        <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center">
          <motion.div
            aria-hidden="true"
            style={{ scale: shadowScale, opacity: shadowOpacity, willChange: 'transform, opacity' }}
            className="sculpture-studio-shadow h-[340px] w-[340px] rounded-full sm:h-[540px] sm:w-[540px]"
          />
        </div>

        {/* Layer 1 (z-[8]): Solid PARASIGHT BEHIND the 3D erythrocyte */}
        <DualDepthWordmark
          variant="solid"
          wordParallaxX={wordParallaxX}
          wordParallaxY={wordParallaxY}
          leftWordX={leftWordX}
          rightWordX={rightWordX}
          wordScale={wordScale}
          wordOpacity={wordOpacity}
        />

        {/* Layer 2 (z-10): Full-bleed edge-to-edge Interactive 3D Erythrocyte & Scanner Lens */}
        <motion.div
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
          style={{ opacity: heroExitOpacity, willChange: 'opacity' }}
          className="pointer-events-none absolute inset-0 z-10"
        >
          <Suspense fallback={<HeroFallbackVisual />}>
            <HeroSculpture3D
              scanProgressRef={scanProgressRef}
              staticProgress={manualScan ? 1 : 0}
            />
          </Suspense>
        </motion.div>

        {/* Layer 3 (z-20): Crisp Outline PARASIGHT IN FRONT of the 3D erythrocyte */}
        <DualDepthWordmark
          variant="outline"
          wordParallaxX={wordParallaxX}
          wordParallaxY={wordParallaxY}
          leftWordX={leftWordX}
          rightWordX={rightWordX}
          wordScale={wordScale}
          wordOpacity={wordOpacity}
        />

        {/* Subtle Architectural Telemetry Corners */}
        <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] text-[#6E7178] sm:text-[11px]">
          <span>01 // OPTIK AI</span>
          <span>YOLOv8n · MOBILENETV2</span>
        </div>

        {/* Spacer preserving vertical rhythm */}
        <div className="flex-1" aria-hidden="true" />

        {/* Bottom Telemetry Bar */}
        <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 border-t border-black/[0.09] pt-3.5 sm:gap-3 sm:pt-4">
          <span className="tabular-metric hidden whitespace-nowrap font-mono text-[11px] text-[#6E7178] sm:inline">
            Zoom optik · Scroll
          </span>
          <span className="tabular-metric whitespace-nowrap font-mono text-[11px] text-[#6E7178] sm:hidden">
            Geser · Scroll
          </span>

          <button
            type="button"
            onClick={() => setManualScan((prev) => !prev)}
            aria-pressed={isScanActive}
            title="Klik untuk mengaktifkan atau menonaktifkan pindaian 3D"
            className="inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.1] bg-white px-3.5 py-1 font-mono text-[10px] font-medium text-[#0B0C0E] shadow-sm transition-colors duration-150 hover:border-black/[0.25] sm:min-h-[30px] sm:gap-2 sm:px-4 sm:text-[11px]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                isScanActive ? 'bg-[#B3245F]' : 'bg-[#0B0C0E]'
              }`}
              aria-hidden="true"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isScanActive ? 'scan' : 'idle'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                {isScanActive ? 'Pindai AI aktif · Jejak parasit' : 'Observasi optik'}
              </motion.span>
            </AnimatePresence>
          </button>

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
    <div className="porcelain-stage-bg relative flex min-h-[calc(100svh-60px)] flex-col justify-between overflow-hidden px-4 pb-6 pt-5 sm:min-h-[calc(100svh-65px)] sm:px-8 sm:pt-6">
      <TopographicBackdrop />

      <div className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] text-[#6E7178] sm:text-[11px]">
        <span>01 // OPTIK AI</span>
        <span>YOLOv8n · MOBILENETV2</span>
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center justify-center">
        <div
          aria-hidden="true"
          className="sculpture-studio-shadow pointer-events-none absolute z-[5] h-[320px] w-[320px] rounded-full sm:h-[480px] sm:w-[480px]"
        />
        <h1 className="pointer-events-none absolute inset-x-0 top-1/2 z-[8] -translate-y-1/2 select-none text-center font-condensed text-[clamp(4.75rem,18vw,16.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.02em] text-[#0B0C0E]">
          PARASIGHT
        </h1>
        <div className="relative z-10 h-[min(320px,80vw)] w-[min(320px,80vw)] sm:h-[min(480px,60vh)] sm:w-[min(480px,60vh)]">
          <HeroFallbackVisual />
        </div>
        <div
          aria-hidden="true"
          className="hero-word-outline pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 select-none text-center font-condensed text-[clamp(4.75rem,18vw,16.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.02em]"
        >
          PARASIGHT
        </div>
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
