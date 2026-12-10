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
const EASE_OUT_EXPO = [0.23, 1, 0.32, 1];

function HeroFallbackVisual() {
  return (
    <img
      src="/visuals/hero-cell-3d.webp"
      alt="Visualisasi 3D eritrosit bikonkaf dan lensa optik ParaSight"
      width={640}
      height={640}
      draggable={false}
      className="h-full w-full select-none object-contain"
    />
  );
}

/**
 * Shared synchronized PARASIGHT wordmark layer used for both the solid back layer (z-10)
 * and the crisp outline front layer (z-30) so the 3D erythrocyte physically pierces the text.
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
        isOutline ? 'z-30' : 'z-10'
      }`}
    >
      <motion.div style={{ x: wordParallaxX, y: wordParallaxY }}>
        <Tag
          aria-label={isOutline ? undefined : 'ParaSight'}
          className={`flex select-none items-center justify-center font-condensed text-[clamp(4.75rem,18.5vw,17.5rem)] font-bold uppercase leading-[0.8] tracking-[-0.02em] ${
            isOutline ? 'hero-word-outline' : 'text-ink'
          }`}
        >
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            style={{ x: leftWordX, scale: wordScale, opacity: wordOpacity }}
            className="inline-block"
          >
            PARA
          </motion.span>
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.74, delay: 0.05, ease: EASE_OUT_EXPO }}
            style={{ x: rightWordX, scale: wordScale, opacity: wordOpacity }}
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
    const mapped = Math.max(0, Math.min(1, (latest - 0.05) / 0.6));
    scanProgressRef.current = mapped;
    const next = latest >= 0.3;
    setDeveloped((prev) => (prev === next ? prev : next));
  });

  // Kinetic gate split of PARA + SIGHT while 3D camera orbits & zooms in
  const leftWordX = useTransform(scrollYProgress, [0.02, 0.36], ['0vw', '-26vw']);
  const rightWordX = useTransform(scrollYProgress, [0.02, 0.36], ['0vw', '26vw']);
  const wordScale = useTransform(scrollYProgress, [0.02, 0.36], [1, 1.24]);
  const wordOpacity = useTransform(scrollYProgress, [0.04, 0.32], [1, 0]);

  // Seamless Continuous Color-Melt (Porcelain #F5F5F2 -> Obsidian #0B0C0E)
  const meltOpacity = useTransform(scrollYProgress, [0.62, 0.92], [0, 1]);
  const sculptureExitOpacity = useTransform(scrollYProgress, [0.66, 0.9], [1, 0]);
  const chromeFadeOut = useTransform(scrollYProgress, [0.56, 0.76], [1, 0]);
  const shadowScale = useTransform(scrollYProgress, [0, 0.68], [0.95, 1.32]);
  const shadowOpacity = useTransform(scrollYProgress, [0, 0.65, 0.88], [0.82, 0.95, 0]);

  // Stark editorial prelude emerging cleanly inside the obsidian melt
  const preludeOpacity = useTransform(scrollYProgress, [0.76, 0.94], [0, 1]);
  const preludeY = useTransform(scrollYProgress, [0.76, 0.96], [28, 0]);

  const isScanActive = developed || manualScan;

  return (
    <div ref={wrapperRef} className="relative h-[240vh] lg:h-[285vh]">
      {/* Dark-header sentinel covering the final Obsidian color-melt band so Header flips seamlessly */}
      <div
        aria-hidden="true"
        data-header-theme="dark"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
      />
      <div className="porcelain-stage-bg sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden px-5 pb-5 pt-24 sm:px-10 sm:pb-6 sm:pt-28">
        <TopographicBackdrop scrollYProgress={scrollYProgress} />

        {/* Studio Grounded Shadow Glow */}
        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
          <motion.div
            aria-hidden="true"
            style={{ scale: shadowScale, opacity: shadowOpacity }}
            className="sculpture-studio-shadow h-[340px] w-[340px] rounded-full sm:h-[540px] sm:w-[540px]"
          />
        </div>

        {/* Layer 1 (z-10): Solid PARASIGHT BEHIND 3D erythrocyte */}
        <DualDepthWordmark
          variant="solid"
          wordParallaxX={wordParallaxX}
          wordParallaxY={wordParallaxY}
          leftWordX={leftWordX}
          rightWordX={rightWordX}
          wordScale={wordScale}
          wordOpacity={wordOpacity}
        />

        {/* Layer 2 (z-20): Full-bleed Interactive 3D Erythrocyte */}
        <motion.div
          style={{ opacity: sculptureExitOpacity }}
          className="pointer-events-none absolute inset-0 z-20"
        >
          <Suspense fallback={<HeroFallbackVisual />}>
            <HeroSculpture3D
              scanProgressRef={scanProgressRef}
              staticProgress={manualScan ? 1 : 0}
            />
          </Suspense>
        </motion.div>

        {/* Layer 3 (z-30): Crisp Outline PARASIGHT IN FRONT of 3D erythrocyte */}
        <DualDepthWordmark
          variant="outline"
          wordParallaxX={wordParallaxX}
          wordParallaxY={wordParallaxY}
          leftWordX={leftWordX}
          rightWordX={rightWordX}
          wordScale={wordScale}
          wordOpacity={wordOpacity}
        />

        {/* Continuous Color-Melt Curtain: Porcelain -> Obsidian #0B0C0E */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: meltOpacity }}
          className="pointer-events-none absolute inset-0 z-[35] bg-[#0B0C0E]"
        />

        {/* Stark Factual Prelude emerging out of the Obsidian melt */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: preludeOpacity, y: preludeY }}
          className="pointer-events-none absolute inset-0 z-[36] flex items-center justify-center px-6 text-center"
        >
          <p className="max-w-[18ch] font-condensed text-[clamp(3rem,7.5vw,6.75rem)] font-bold uppercase leading-[0.9] tracking-[-0.02em] text-porcelain">
            SATU PREPARAT.
            <span className="block text-white/45">RIBUAN SEL.</span>
          </p>
        </motion.div>

        {/* Top Minimal Optical Specification */}
        <motion.div
          style={{ opacity: chromeFadeOut }}
          className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-graphite">
            Mikroskopi Malaria · AI &amp; Grad-CAM
          </span>
          <span className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-mute sm:inline">
            1000× OIL IMMERSION · YOLOv8n / MOBILENETV2
          </span>
        </motion.div>

        <div className="flex-1" aria-hidden="true" />

        {/* Bottom Architectural Instrument Bar */}
        <motion.div
          style={{ opacity: chromeFadeOut }}
          className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 border-t border-black/[0.1] pt-3"
        >
          <span className="tabular-metric inline-flex items-center gap-2.5 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
            <span aria-hidden="true" className="inline-block h-3 w-px bg-ink/40" />
            <span>Scroll</span>
          </span>

          <button
            type="button"
            onClick={() => setManualScan((prev) => !prev)}
            aria-pressed={isScanActive}
            title="Aktifkan atau nonaktifkan fokus pindai 3D"
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap border border-black/[0.14] bg-porcelain/90 px-4 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink backdrop-blur-sm transition-[border-color,background-color,transform] duration-150 hover:border-black/[0.34] hover:bg-white active:scale-[0.97] sm:min-h-[34px]"
          >
            <span
              className={`h-1.5 w-1.5 transition-colors duration-200 ${
                isScanActive ? 'bg-giemsa' : 'bg-ink'
              }`}
              aria-hidden="true"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isScanActive ? 'scan' : 'idle'}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.14 }}
              >
                {isScanActive ? 'Pindai AI aktif' : 'Observasi optik'}
              </motion.span>
            </AnimatePresence>
          </button>

          <a
            href="#dokumentasi"
            className="inline-flex min-h-[42px] items-center gap-1.5 px-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-mute transition-colors duration-150 hover:text-ink sm:min-h-[34px]"
          >
            <span>Dokumentasi</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
          </a>
        </motion.div>
      </div>
    </div>
  );
}

function ReducedMotionHero() {
  return (
    <div className="porcelain-stage-bg relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 pb-6 pt-24 sm:px-10 sm:pt-28">
      <TopographicBackdrop />

      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-graphite">
          Mikroskopi Malaria · AI &amp; Grad-CAM
        </span>
        <span className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-mute sm:inline">
          1000× OIL IMMERSION · YOLOv8n / MOBILENETV2
        </span>
      </div>

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center">
        <div
          aria-hidden="true"
          className="sculpture-studio-shadow pointer-events-none absolute z-[5] h-[320px] w-[320px] rounded-full sm:h-[480px] sm:w-[480px]"
        />
        <h1 className="pointer-events-none absolute inset-x-0 top-1/2 z-[8] -translate-y-1/2 select-none text-center font-condensed text-[clamp(4.75rem,18.5vw,17.5rem)] font-bold uppercase leading-[0.8] tracking-[-0.02em] text-ink">
          PARASIGHT
        </h1>
        <div className="relative z-10 h-[min(320px,80vw)] w-[min(320px,80vw)] sm:h-[min(480px,60vh)] sm:w-[min(480px,60vh)]">
          <HeroFallbackVisual />
        </div>
        <div
          aria-hidden="true"
          className="hero-word-outline pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 select-none text-center font-condensed text-[clamp(4.75rem,18.5vw,17.5rem)] font-bold uppercase leading-[0.8] tracking-[-0.02em]"
        >
          PARASIGHT
        </div>
      </div>

      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 border-t border-black/[0.1] pt-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
          ParaSight Optics
        </span>
        <a
          href="#dokumentasi"
          className="inline-flex min-h-[42px] items-center gap-1.5 px-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-mute hover:text-ink sm:min-h-[34px]"
        >
          <span>Dokumentasi</span>
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default function HeroDevelop() {
  const reduced = useReducedMotion();

  return (
    <section aria-label="ParaSight Hero" className="relative bg-porcelain">
      {!reduced ? <ScrollZoomHero /> : <ReducedMotionHero />}
    </section>
  );
}
