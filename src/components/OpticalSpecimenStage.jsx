import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Microscope, ZoomIn } from 'lucide-react';

export const HERO_SPECIMENS = [
  {
    id: 'sample-parasitized',
    mode: 'single',
    label: 'Parasitized',
    url: '/samples/parasitized.png',
    anatomy: 'Cincin kromatin Giemsa',
    calloutTitle: 'Cincin kromatin',
    calloutSub: 'Zona fokus Grad-CAM',
    calloutTone: '#BE123C',
    anchor: { x: 65, y: 42 },
    kind: 'single',
    tag: 'Sel Tunggal',
  },
  {
    id: 'sample-uninfected',
    mode: 'single',
    label: 'Uninfected',
    url: '/samples/uninfected.png',
    anatomy: 'Sitoplasma homogen bersih',
    calloutTitle: 'Sitoplasma bersih',
    calloutSub: 'Tanpa inklusi parasit',
    calloutTone: '#047857',
    anchor: { x: 52, y: 48 },
    kind: 'single',
    tag: 'Sel Tunggal',
  },
  {
    id: 'sample-smear',
    mode: 'smear',
    label: 'Apusan Multi-Sel',
    url: '/samples/smear_sample.jpg',
    anatomy: 'Mikrograf apusan darah tipis monolayer (507×397)',
    calloutTitle: 'Apusan tipis',
    calloutSub: 'Segmentasi Watershed',
    calloutTone: '#0E7490',
    anchor: { x: 24, y: 26 },
    kind: 'smear',
    tag: 'Multi-Sel',
  },
];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const TAB_SPRING = { type: 'spring', stiffness: 460, damping: 34 };
const LOUPE_SIZE = 112;
const LOUPE_HALF = LOUPE_SIZE / 2;
const LOUPE_MAG = 2.25;

function MicrometerScaleBar() {
  const ticks = Array.from({ length: 25 }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-8 bottom-3 z-10 hidden items-end justify-between opacity-40 sm:flex"
    >
      {ticks.map((t) => (
        <span
          key={t}
          className={`w-px bg-[#0F1D22] ${
            t % 6 === 0 ? 'h-2.5' : t % 3 === 0 ? 'h-1.5' : 'h-1'
          }`}
        />
      ))}
    </div>
  );
}

function ReticleRing({ specimenKey, reduced }) {
  return (
    <motion.svg
      key={specimenKey}
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0.35, rotate: -7, scale: 0.97 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
      className="pointer-events-none absolute h-[256px] w-[256px] sm:h-[278px] sm:w-[278px]"
    >
      <circle
        cx="140"
        cy="140"
        r="128"
        stroke="#0F1D22"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <line x1="140" y1="4" x2="140" y2="14" stroke="#0E7490" strokeOpacity="0.45" strokeWidth="1.25" />
      <line x1="140" y1="266" x2="140" y2="276" stroke="#0E7490" strokeOpacity="0.45" strokeWidth="1.25" />
      <line x1="4" y1="140" x2="14" y2="140" stroke="#0E7490" strokeOpacity="0.45" strokeWidth="1.25" />
      <line x1="266" y1="140" x2="276" y2="140" stroke="#0E7490" strokeOpacity="0.45" strokeWidth="1.25" />
    </motion.svg>
  );
}

export default function OpticalSpecimenStage({ onLaunchSpecimen }) {
  const [selectedId, setSelectedId] = useState(HERO_SPECIMENS[0].id);
  const [lensZoom, setLensZoom] = useState(1);
  const [loupeVisible, setLoupeVisible] = useState(false);
  const [boxDims, setBoxDims] = useState({ w: 204, h: 204 });

  const reduced = useReducedMotion();
  const targetRef = useRef(null);

  const rawX = useMotionValue(100);
  const rawY = useMotionValue(100);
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
    <motion.figure
      data-sample="true"
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, delay: 0.06, ease: EASE_OUT_EXPO }}
      className="optical-housing min-w-0 overflow-hidden rounded-2xl"
    >
      {/* Instrument Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F1D22]/[0.07] bg-white/90 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F1D22]">
          <Microscope className="h-4 w-4 shrink-0 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
          <span>Lensa Pratinjau</span>
          <span className="hidden font-mono text-[11px] font-normal text-[#445860] sm:inline">
            · Arahkan kursor untuk kaca pembesar
          </span>
        </div>

        <div className="inline-flex items-center rounded-lg border border-[#0F1D22]/[0.08] bg-[#EAF0F3] p-0.5">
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
                className={`relative inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-md px-2.5 font-mono text-xs font-medium tabular-metric transition-colors duration-150 sm:min-h-[30px] sm:min-w-[42px] ${
                  active ? 'text-white' : 'text-[#445860] hover:text-[#0F1D22]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-zoom-pill"
                    transition={TAB_SPRING}
                    className="absolute inset-0 rounded-md bg-[#0E7490]"
                    aria-hidden="true"
                  />
                )}
                {scale === 2 && (
                  <ZoomIn className="relative z-10 h-3 w-3" strokeWidth={2} aria-hidden="true" />
                )}
                <span className="relative z-10">{scale}×</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Specimen Selector Strip */}
      <div className="border-b border-[#0F1D22]/[0.06] bg-white px-4 py-2.5 sm:px-5">
        <div
          role="tablist"
          aria-label="Pilih spesimen referensi pratinjau"
          className="flex flex-wrap gap-1.5"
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
                className={`relative min-h-[44px] cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-colors duration-150 sm:min-h-[34px] ${
                  active ? 'text-[#0F1D22]' : 'text-[#445860] hover:text-[#0F1D22]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-specimen-tab"
                    transition={TAB_SPRING}
                    className="absolute inset-0 rounded-lg border border-[#0E7490]/30 bg-[#EAF0F3]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Calibrated Brightfield Optical Aperture Well */}
      <div className="brightfield-well relative flex h-80 items-center justify-center overflow-auto p-6 sm:h-[360px]">
        {/* Precision Corner Reticles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-4 z-10">
          <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t border-[#0F1D22]/25" />
          <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t border-[#0F1D22]/25" />
          <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-[#0F1D22]/25" />
          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-[#0F1D22]/25" />
        </div>

        <MicrometerScaleBar />

        {preview.kind === 'single' && lensZoom === 1 && (
          <ReticleRing specimenKey={preview.id} reduced={reduced} />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={preview.id}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, filter: 'blur(6px)' }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, filter: 'blur(4px)' }
            }
            transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
            className="relative flex items-center justify-center"
          >
            {preview.kind === 'single' ? (
              <div className="relative flex items-center justify-center">
                <div
                  ref={targetRef}
                  onPointerEnter={handlePointerEnter}
                  onPointerMove={handlePointerMove}
                  onPointerLeave={handlePointerLeave}
                  className={`eyepiece-lens shrink-0 overflow-hidden rounded-full transition-[width,height] duration-200 ease-out ${
                    lensZoom === 1 && !reduced ? 'cursor-crosshair' : ''
                  }`}
                  style={{
                    width: `${204 * lensZoom}px`,
                    height: `${204 * lensZoom}px`,
                  }}
                >
                  <img
                    src={preview.url}
                    alt={`Pratinjau spesimen referensi ${preview.label}`}
                    draggable={false}
                    className="aperture-mask h-full w-full select-none object-contain p-4"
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
                        backgroundColor: '#091317',
                        backgroundSize: `${boxDims.w * LOUPE_MAG}px ${boxDims.h * LOUPE_MAG}px`,
                        backgroundPositionX: bgPosX,
                        backgroundPositionY: bgPosY,
                      }}
                      className="pointer-events-none absolute z-30 rounded-full border-2 border-white/90 shadow-xl ring-1 ring-[#0E7490]/50"
                    >
                      <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-white/75" />
                      <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-white/75" />
                      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#092026]/85 px-1.5 py-0.5 font-mono text-[9px] font-medium text-white">
                        {LOUPE_MAG}×
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* Fine Clinical Leader-Line Callout (Wide Desktop 1x, fades gently on loupe) */}
                {lensZoom === 1 && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: loupeVisible ? 0.12 : 1 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute inset-0 hidden xl:block"
                  >
                    <svg
                      viewBox="0 0 360 220"
                      className="absolute -left-[78px] -top-[8px] h-[220px] w-[360px] overflow-visible"
                    >
                      <circle
                        cx={78 + (preview.anchor.x / 100) * 204}
                        cy={8 + (preview.anchor.y / 100) * 204}
                        r="4"
                        fill={preview.calloutTone}
                        fillOpacity="0.22"
                      />
                      <circle
                        cx={78 + (preview.anchor.x / 100) * 204}
                        cy={8 + (preview.anchor.y / 100) * 204}
                        r="2"
                        fill={preview.calloutTone}
                      />
                      <polyline
                        points={`${78 + (preview.anchor.x / 100) * 204},${8 + (preview.anchor.y / 100) * 204} 296,42 326,42`}
                        fill="none"
                        stroke="#0F1D22"
                        strokeOpacity="0.35"
                        strokeWidth="1"
                      />
                    </svg>
                    <div className="absolute -right-[134px] top-[18px] w-[124px] text-left">
                      <p className="font-display text-xs font-bold leading-tight text-[#0F1D22]">
                        {preview.calloutTitle}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#445860]">
                        {preview.calloutSub}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            ) : (
              <div
                ref={targetRef}
                onPointerEnter={handlePointerEnter}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                className={`relative shrink-0 overflow-hidden rounded-lg border border-[#0F1D22]/[0.1] bg-white shadow-lg transition-[width] duration-200 ease-out ${
                  lensZoom === 1 && !reduced ? 'cursor-crosshair' : ''
                }`}
                style={{
                  width: lensZoom === 1 ? '100%' : `${lensZoom * 100}%`,
                  maxWidth: lensZoom === 1 ? '400px' : 'none',
                }}
              >
                <img
                  src={preview.url}
                  alt={`Pratinjau spesimen referensi ${preview.label}`}
                  draggable={false}
                  className="block h-auto w-full select-none object-contain"
                />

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
                      backgroundColor: '#FFFFFF',
                      backgroundSize: `${boxDims.w * LOUPE_MAG}px ${boxDims.h * LOUPE_MAG}px`,
                      backgroundPositionX: bgPosX,
                      backgroundPositionY: bgPosY,
                    }}
                    className="pointer-events-none absolute z-30 rounded-full border-2 border-[#0E7490] shadow-xl ring-2 ring-white/85"
                  >
                    <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-[#0E7490]/80" />
                    <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-[#0E7490]/80" />
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Stage Footer Action Strip */}
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0F1D22]/[0.07] bg-white px-4 py-3 text-xs text-[#445860] sm:px-5">
        <span className="font-medium text-[#445860]">{preview.anatomy}</span>
        <button
          type="button"
          onClick={() => onLaunchSpecimen(preview.mode, preview.id)}
          className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 font-semibold text-[#0E7490] transition-colors hover:text-[#0A5B71] sm:min-h-[34px]"
        >
          <span>Analisis spesimen ini</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </figcaption>
    </motion.figure>
  );
}
