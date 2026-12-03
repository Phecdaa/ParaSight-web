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

export const HERO_SPECIMENS = [
  {
    id: 'sample-parasitized',
    mode: 'single',
    label: 'Parasitized',
    url: '/samples/parasitized.png',
    caption: 'Cincin kromatin · Giemsa',
    tone: '#FB7185',
    kind: 'single',
  },
  {
    id: 'sample-uninfected',
    mode: 'single',
    label: 'Uninfected',
    url: '/samples/uninfected.png',
    caption: 'Eritrosit normal · bersih',
    tone: '#34D399',
    kind: 'single',
  },
  {
    id: 'sample-smear',
    mode: 'smear',
    label: 'Apusan',
    url: '/samples/smear_sample.jpg',
    caption: 'Apusan tipis · 28 sel',
    tone: '#FAFAF8',
    kind: 'smear',
  },
];

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const LOUPE_SIZE = 122;
const LOUPE_HALF = LOUPE_SIZE / 2;
const LOUPE_MAG = 2.5;
const FIELD_UM = 64;

function CalibrationDial({ specimenKey, reduced }) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <motion.svg
      key={specimenKey}
      viewBox="0 0 440 440"
      fill="none"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0.2, rotate: -24, scale: 0.96 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <circle
        cx="220"
        cy="220"
        r="214"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />
      {ticks.map((deg) => {
        const major = deg % 90 === 0;
        const rad = (deg * Math.PI) / 180;
        const rOuter = 214;
        const rInner = major ? 202 : deg % 30 === 0 ? 207 : 210;
        const x1 = 220 + rInner * Math.cos(rad);
        const y1 = 220 + rInner * Math.sin(rad);
        const x2 = 220 + rOuter * Math.cos(rad);
        const y2 = 220 + rOuter * Math.sin(rad);
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={major ? 'rgba(250,250,248,0.55)' : 'rgba(255,255,255,0.2)'}
            strokeWidth={major ? '1.3' : '0.85'}
          />
        );
      })}
    </motion.svg>
  );
}

export default function OpticalSpecimenStage({
  onCoordinateChange,
  onSpecimenChange,
}) {
  const [selectedId, setSelectedId] = useState(HERO_SPECIMENS[0].id);
  const [lensZoom, setLensZoom] = useState(1);
  const [loupeVisible, setLoupeVisible] = useState(false);
  const [stageHovered, setStageHovered] = useState(false);
  const [boxDims, setBoxDims] = useState({ w: 340, h: 340 });

  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const targetRef = useRef(null);
  const isInView = useInView(stageRef, { amount: 0.2 });

  const rawX = useMotionValue(170);
  const rawY = useMotionValue(170);
  const smoothX = useSpring(rawX, { stiffness: 460, damping: 36, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 460, damping: 36, mass: 0.4 });

  const loupeLeft = useTransform(smoothX, (v) => v - LOUPE_HALF);
  const loupeTop = useTransform(smoothY, (v) => v - LOUPE_HALF);
  const bgPosX = useTransform(smoothX, (v) => LOUPE_HALF - v * LOUPE_MAG);
  const bgPosY = useTransform(smoothY, (v) => LOUPE_HALF - v * LOUPE_MAG);

  const preview =
    HERO_SPECIMENS.find((item) => item.id === selectedId) || HERO_SPECIMENS[0];

  const selectSpecimen = (item) => {
    setSelectedId(item.id);
    setLoupeVisible(false);
    onSpecimenChange?.(item);
  };

  const pushCoords = (x, y, width, height) => {
    if (!onCoordinateChange || width <= 0 || height <= 0) return;
    const umX = ((x / width) * FIELD_UM).toFixed(1);
    const umY = ((y / height) * FIELD_UM).toFixed(1);
    onCoordinateChange(`X ${umX} µm · Y ${umY} µm · 1000× OIL`);
  };

  const handlePointerEnter = (e) => {
    setStageHovered(true);
    if (e.pointerType !== 'mouse' || lensZoom !== 1 || reduced) return;
    const rect = targetRef.current?.getBoundingClientRect();
    if (!rect) return;
    setBoxDims({ w: rect.width, h: rect.height });
    const x = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
    const y = Math.min(rect.height, Math.max(0, e.clientY - rect.top));
    rawX.set(x);
    rawY.set(y);
    pushCoords(x, y, rect.width, rect.height);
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
    pushCoords(x, y, rect.width, rect.height);
  };

  const handlePointerLeave = () => {
    setStageHovered(false);
    setLoupeVisible(false);
    onCoordinateChange?.(null);
  };

  return (
    <figure
      ref={stageRef}
      data-sample="true"
      onFocusCapture={() => setStageHovered(true)}
      onBlurCapture={() => setStageHovered(false)}
      className="relative flex select-none flex-col items-center"
    >
      {/* Monumental Centered Leica Objective Aperture */}
      <div className="relative flex h-[276px] w-[276px] items-center justify-center sm:h-[336px] sm:w-[336px] lg:h-[388px] lg:w-[388px]">
        <CalibrationDial specimenKey={preview.id} reduced={reduced} />

        <AnimatePresence mode="wait">
          <motion.div
            key={preview.id}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, filter: 'blur(14px)' }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, filter: 'blur(5px)' }
            }
            // OVERRIDE: optical focus-lock calibration transition [craft tier §5]
            transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
            className="relative flex h-[240px] w-[240px] items-center justify-center sm:h-[296px] sm:w-[296px] lg:h-[344px] lg:w-[344px]"
          >
            {/* Single gentle ambient lens breathing (pauses off-screen, on hover/focus, and under reduced motion) */}
            <motion.div
              animate={
                !reduced && isInView && lensZoom === 1 && !stageHovered && !loupeVisible
                  ? { scale: [1, 1.016, 1] }
                  : { scale: 1 }
              }
              transition={
                !reduced && isInView && lensZoom === 1 && !stageHovered && !loupeVisible
                  ? { duration: 7.5, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.2 }
              }
              className="relative h-full w-full"
            >
              <div
                ref={targetRef}
                data-cursor="hide"
                onPointerEnter={handlePointerEnter}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                className={`eyepiece-monolith relative h-full w-full overflow-hidden rounded-full ${
                  lensZoom === 1 && !reduced ? 'cursor-crosshair' : ''
                }`}
              >
                <img
                  src={preview.url}
                  alt={`Spesimen referensi ${preview.label}`}
                  draggable={false}
                  className={`aperture-mask h-full w-full select-none transition-transform duration-300 ease-out ${
                    preview.kind === 'single' ? 'object-contain p-4 sm:p-5' : 'object-cover'
                  }`}
                  style={{ transform: `scale(${lensZoom})` }}
                />

                {/* Interactive 2.5x Optical Loupe with Surgical Leica Point */}
                {loupeVisible && lensZoom === 1 && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.86 }}
                    transition={{ duration: 0.14 }}
                    style={{
                      left: loupeLeft,
                      top: loupeTop,
                      width: LOUPE_SIZE,
                      height: LOUPE_SIZE,
                      backgroundImage: `url(${preview.url})`,
                      backgroundRepeat: 'no-repeat',
                      backgroundColor: preview.kind === 'single' ? '#050607' : '#e8eaee',
                      backgroundSize: `${boxDims.w * LOUPE_MAG}px ${boxDims.h * LOUPE_MAG}px`,
                      backgroundPositionX: bgPosX,
                      backgroundPositionY: bgPosY,
                    }}
                    className="pointer-events-none absolute z-30 rounded-full border border-white/85 shadow-2xl ring-1 ring-white/25"
                  >
                    <span className="absolute left-1/2 top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-white/75" />
                    <span className="absolute left-1/2 top-1/2 h-px w-3.5 -translate-x-1/2 -translate-y-1/2 bg-white/75" />
                    <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FB7185]" />
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#050607]/85 px-1.5 py-0.5 font-mono text-[9px] font-medium text-[#FAFAF8]">
                      {LOUPE_MAG}×
                    </span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Minimal Floating Specimen Filmstrip & Zoom Dock */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <div
          role="tablist"
          aria-label="Pilih spesimen lensa utama"
          className="inline-flex items-center gap-1 rounded-full border border-white/[0.11] bg-[#0D0F12]/90 p-1"
        >
          {HERO_SPECIMENS.map((item) => {
            const active = item.id === preview.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectSpecimen(item)}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full pl-1.5 pr-3 text-xs font-medium transition-colors duration-150 sm:min-h-[34px] ${
                  active
                    ? 'bg-[#FAFAF8] text-[#050607]'
                    : 'text-[#9096A0] hover:text-[#FAFAF8]'
                }`}
              >
                <span className="h-5 w-5 shrink-0 overflow-hidden rounded-full border border-black/20 bg-[#050607]">
                  <img
                    src={item.url}
                    alt=""
                    aria-hidden="true"
                    className={`h-full w-full ${item.kind === 'single' ? 'object-contain p-0.5' : 'object-cover'}`}
                  />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={lensZoom === 2}
          onClick={() => {
            setLensZoom((z) => (z === 1 ? 2 : 1));
            setLoupeVisible(false);
          }}
          className={`tabular-metric inline-flex min-h-[40px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border px-3 font-mono text-xs font-medium transition-colors duration-150 sm:min-h-[34px] ${
            lensZoom === 2
              ? 'border-[#FAFAF8] bg-[#FAFAF8] text-[#050607]'
              : 'border-white/[0.12] bg-[#0D0F12]/90 text-[#9096A0] hover:border-white/25 hover:text-[#FAFAF8]'
          }`}
          title="Perbesar lensa"
        >
          {lensZoom}×
        </button>
      </div>
    </figure>
  );
}
