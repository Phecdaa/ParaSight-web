import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';

export const HERO_SPECIMENS = [
  {
    id: 'sample-parasitized',
    mode: 'single',
    label: 'Parasitized',
    shortLabel: 'Parasitized',
    url: '/samples/parasitized.png',
    calloutTitle: 'Cincin kromatin',
    calloutSub: 'Fokus Grad-CAM',
    calloutTone: '#FB7185',
    anchor: { x: 66, y: 40 },
    kind: 'single',
  },
  {
    id: 'sample-uninfected',
    mode: 'single',
    label: 'Uninfected',
    shortLabel: 'Uninfected',
    url: '/samples/uninfected.png',
    calloutTitle: 'Sitoplasma bersih',
    calloutSub: 'Tanpa inklusi parasit',
    calloutTone: '#34D399',
    anchor: { x: 52, y: 48 },
    kind: 'single',
  },
  {
    id: 'sample-smear',
    mode: 'smear',
    label: 'Apusan Multi-Sel',
    shortLabel: 'Apusan',
    url: '/samples/smear_sample.jpg',
    calloutTitle: 'Apusan tipis',
    calloutSub: 'Segmentasi Watershed',
    calloutTone: '#7DD3FC',
    anchor: { x: 46, y: 38 },
    kind: 'smear',
  },
];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const TAB_SPRING = { type: 'spring', stiffness: 460, damping: 34 };
const LOUPE_SIZE = 116;
const LOUPE_HALF = LOUPE_SIZE / 2;
const LOUPE_MAG = 2.25;

function MicrometerTicks({ dark = false }) {
  const ticks = Array.from({ length: 29 }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex w-full max-w-[340px] items-end justify-between px-2 ${
        dark ? 'opacity-30' : 'opacity-35'
      }`}
    >
      {ticks.map((t) => (
        <span
          key={t}
          className={`w-px ${dark ? 'bg-white' : 'bg-[#0F1D22]'} ${
            t % 7 === 0 ? 'h-2.5' : t % 2 === 0 ? 'h-1.5' : 'h-1'
          }`}
        />
      ))}
    </div>
  );
}

function ReticleRing({ specimenKey, reduced, dark }) {
  return (
    <motion.svg
      key={specimenKey}
      viewBox="0 0 420 420"
      fill="none"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0.3, rotate: -6, scale: 0.97 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <circle
        cx="210"
        cy="210"
        r="202"
        stroke={dark ? '#FFFFFF' : '#0F1D22'}
        strokeOpacity={dark ? '0.16' : '0.12'}
        strokeWidth="1"
        strokeDasharray="3 6"
      />
      <line
        x1="210"
        y1="0"
        x2="210"
        y2="14"
        stroke={dark ? '#7DD3FC' : '#0E7490'}
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
      <line
        x1="210"
        y1="406"
        x2="210"
        y2="420"
        stroke={dark ? '#7DD3FC' : '#0E7490'}
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
      <line
        x1="0"
        y1="210"
        x2="14"
        y2="210"
        stroke={dark ? '#7DD3FC' : '#0E7490'}
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
      <line
        x1="406"
        y1="210"
        x2="420"
        y2="210"
        stroke={dark ? '#7DD3FC' : '#0E7490'}
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
    </motion.svg>
  );
}

export default function OpticalSpecimenStage({ onLaunchSpecimen, variant = 'dark' }) {
  const [selectedId, setSelectedId] = useState(HERO_SPECIMENS[0].id);
  const [lensZoom, setLensZoom] = useState(1);
  const [loupeVisible, setLoupeVisible] = useState(false);
  const [boxDims, setBoxDims] = useState({ w: 340, h: 340 });

  const isDark = variant === 'dark';
  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const targetRef = useRef(null);
  const isInView = useInView(stageRef, { amount: 0.25 });

  const rawX = useMotionValue(160);
  const rawY = useMotionValue(160);
  const smoothX = useSpring(rawX, { stiffness: 460, damping: 36, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 460, damping: 36, mass: 0.4 });

  const loupeLeft = useTransform(smoothX, (v) => v - LOUPE_HALF);
  const loupeTop = useTransform(smoothY, (v) => v - LOUPE_HALF);
  const bgPosX = useTransform(smoothX, (v) => LOUPE_HALF - v * LOUPE_MAG);
  const bgPosY = useTransform(smoothY, (v) => LOUPE_HALF - v * LOUPE_MAG);

  const preview =
    HERO_SPECIMENS.find((item) => item.id === selectedId) || HERO_SPECIMENS[0];

  const handlePointerEnter = (e) => {
    if (e.pointerType !== 'mouse' || lensZoom !== 1 || reduced) return;
    const rect = targetRef.current?.getBoundingClientRect();
    if (!rect) return;
    setBoxDims({ w: rect.width, h: rect.height });
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
    setLoupeVisible(true);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse' || lensZoom !== 1 || reduced) return;
    const rect = targetRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
    const y = Math.min(rect.height, Math.max(0, e.clientY - rect.top));
    rawX.set(x);
    rawY.set(y);
  };

  const handlePointerLeave = () => {
    setLoupeVisible(false);
  };

  return (
    <figure
      ref={stageRef}
      data-sample="true"
      className="relative flex min-w-0 flex-col items-center"
    >
      {/* Monumental Optical Circular Aperture */}
      <div className="relative flex items-center justify-center p-4 sm:p-6">
        <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[340px] sm:w-[340px] lg:h-[400px] lg:w-[400px] xl:h-[436px] xl:w-[436px]">
          <ReticleRing specimenKey={preview.id} reduced={reduced} dark={isDark} />

          <AnimatePresence mode="wait">
            <motion.div
              key={preview.id}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, filter: 'blur(8px)' }
              }
              animate={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, filter: 'blur(0px)' }
              }
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, filter: 'blur(4px)' }
              }
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="relative flex h-[268px] w-[268px] items-center justify-center sm:h-[308px] sm:w-[308px] lg:h-[364px] lg:w-[364px] xl:h-[396px] xl:w-[396px]"
            >
              {/* Ambient breathing loop (pauses off-screen and under reduced motion) */}
              <motion.div
                animate={
                  !reduced && isInView && lensZoom === 1
                    ? { scale: [1, 1.015, 1] }
                    : { scale: 1 }
                }
                transition={
                  !reduced && isInView && lensZoom === 1
                    ? { duration: 8, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
                className="relative h-full w-full"
              >
                <div
                  ref={targetRef}
                  onPointerEnter={handlePointerEnter}
                  onPointerMove={handlePointerMove}
                  onPointerLeave={handlePointerLeave}
                  className={`${
                    isDark ? 'eyepiece-lens-dark' : 'eyepiece-lens'
                  } relative h-full w-full overflow-hidden rounded-full ${
                    lensZoom === 1 && !reduced ? 'cursor-crosshair' : ''
                  }`}
                >
                  <img
                    src={preview.url}
                    alt={`Pratinjau spesimen referensi ${preview.label}`}
                    draggable={false}
                    className={`aperture-mask h-full w-full select-none transition-transform duration-300 ease-out ${
                      preview.kind === 'single' ? 'object-contain p-5 sm:p-7' : 'object-cover'
                    }`}
                    style={{ transform: `scale(${lensZoom})` }}
                  />

                  {/* Interactive Cursor-Tracking Optical Loupe (Desktop 1x) */}
                  {loupeVisible && lensZoom === 1 && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.14 }}
                      style={{
                        left: loupeLeft,
                        top: loupeTop,
                        width: LOUPE_SIZE,
                        height: LOUPE_SIZE,
                        backgroundImage: `url(${preview.url})`,
                        backgroundRepeat: 'no-repeat',
                        backgroundColor: preview.kind === 'single' ? '#050d10' : '#f1f5f9',
                        backgroundSize: `${boxDims.w * LOUPE_MAG}px ${boxDims.h * LOUPE_MAG}px`,
                        backgroundPositionX: bgPosX,
                        backgroundPositionY: bgPosY,
                      }}
                      className="pointer-events-none absolute z-30 rounded-full border border-white/85 shadow-2xl ring-1 ring-[#7DD3FC]/40"
                    >
                      <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-white/80" />
                      <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-white/80" />
                      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#071A1F]/85 px-1.5 py-0.5 font-mono text-[9px] font-medium text-white">
                        {LOUPE_MAG}×
                      </span>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* Fine Clinical Leader-Line Callout (Wide Desktop 1x, bounded cleanly inside stage) */}
              {lensZoom === 1 && (
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: loupeVisible ? 0.15 : 1 }}
                  transition={{ duration: 0.18 }}
                  className="pointer-events-none absolute inset-0 hidden xl:block"
                >
                  <svg viewBox="0 0 396 396" className="h-full w-full overflow-visible">
                    <circle
                      cx={(preview.anchor.x / 100) * 396}
                      cy={(preview.anchor.y / 100) * 396}
                      r="6"
                      fill={preview.calloutTone}
                      fillOpacity="0.22"
                    />
                    <circle
                      cx={(preview.anchor.x / 100) * 396}
                      cy={(preview.anchor.y / 100) * 396}
                      r="2.5"
                      fill={preview.calloutTone}
                    />
                    <polyline
                      points={`${(preview.anchor.x / 100) * 396},${(preview.anchor.y / 100) * 396} 352,44 398,44`}
                      fill="none"
                      stroke={isDark ? '#FFFFFF' : '#0F1D22'}
                      strokeOpacity={isDark ? '0.42' : '0.35'}
                      strokeWidth="1"
                    />
                  </svg>
                  <div className="absolute -right-[108px] top-[24px] w-[112px] text-left">
                    <p
                      className={`font-display text-xs font-bold leading-tight ${
                        isDark ? 'text-white' : 'text-[#0F1D22]'
                      }`}
                    >
                      {preview.calloutTitle}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] leading-snug ${
                        isDark ? 'text-[#B8D4DC]' : 'text-[#445860]'
                      }`}
                    >
                      {preview.calloutSub}
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <MicrometerTicks dark={isDark} />

      {/* Minimal Floating Instrument Strip Below Lens */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <div
          role="tablist"
          aria-label="Pilih spesimen referensi pratinjau"
          className={`inline-flex items-center rounded-lg border p-0.5 ${
            isDark
              ? 'border-white/15 bg-[#051216]'
              : 'border-[#0F1D22]/[0.09] bg-[#EAF0F3]'
          }`}
        >
          {HERO_SPECIMENS.map((item) => {
            const active = item.id === preview.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedId(item.id);
                  setLoupeVisible(false);
                }}
                className={`relative min-h-[44px] cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors duration-150 sm:min-h-[32px] ${
                  active
                    ? isDark
                      ? 'text-white'
                      : 'text-[#0F1D22]'
                    : isDark
                      ? 'text-[#9CC2CC] hover:text-white'
                      : 'text-[#445860] hover:text-[#0F1D22]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-specimen-tab"
                    transition={TAB_SPRING}
                    className={`absolute inset-0 rounded-md ${
                      isDark ? 'bg-white/15' : 'bg-white shadow-sm'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Small Mono 1x / 2x Toggle Chips */}
        <div
          className={`inline-flex items-center rounded-lg border p-0.5 ${
            isDark
              ? 'border-white/15 bg-[#051216]'
              : 'border-[#0F1D22]/[0.09] bg-[#EAF0F3]'
          }`}
        >
          {[1, 2].map((scale) => {
            const active = lensZoom === scale;
            return (
              <button
                key={scale}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setLensZoom(scale);
                  if (scale !== 1) setLoupeVisible(false);
                }}
                className={`relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md px-2.5 font-mono text-xs font-medium tabular-metric transition-colors duration-150 sm:min-h-[32px] sm:min-w-[38px] ${
                  active
                    ? isDark
                      ? 'text-[#0B252C]'
                      : 'text-white'
                    : isDark
                      ? 'text-[#9CC2CC] hover:text-white'
                      : 'text-[#445860] hover:text-[#0F1D22]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-zoom-pill"
                    transition={TAB_SPRING}
                    className={`absolute inset-0 rounded-md ${
                      isDark ? 'bg-white' : 'bg-[#0E7490]'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{scale}×</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onLaunchSpecimen(preview.mode, preview.id)}
          className={`group inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors duration-150 sm:min-h-[32px] ${
            isDark
              ? 'text-[#7DD3FC] hover:text-white'
              : 'text-[#0E7490] hover:text-[#0A5B71]'
          }`}
        >
          <span>Analisis</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </div>
    </figure>
  );
}
