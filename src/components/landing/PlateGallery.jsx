import { useCallback, useEffect, useRef, useState } from 'react';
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
import RevealLine from './RevealLine.jsx';

const PLATES = [
  {
    roman: 'I',
    title: 'Parasitized',
    label: 'Cincin kromatin · Giemsa',
    src: '/samples/parasitized.png',
    kind: 'disc',
    mode: 'single',
    sampleId: 'sample-parasitized',
  },
  {
    roman: 'II',
    title: 'Uninfected',
    label: 'Eritrosit normal',
    src: '/samples/uninfected.png',
    kind: 'disc',
    mode: 'single',
    sampleId: 'sample-uninfected',
  },
  {
    roman: 'III',
    title: 'Apusan tipis',
    label: '507×397 px · monolayer',
    src: '/samples/smear_sample.jpg',
    kind: 'print',
    mode: 'smear',
    sampleId: 'sample-smear',
  },
  {
    roman: 'IV',
    title: 'Watershed',
    label: '28 sel · 11 terinfeksi · 39,3%',
    src: '/samples/smear_annotated.jpg',
    kind: 'print',
    mode: 'smear',
    sampleId: 'sample-smear',
  },
  {
    roman: 'V',
    title: 'Grad-CAM',
    label: 'Keyakinan 99,8% · Sigmoid 0,002',
    src: '/samples/parasitized_gradcam.png',
    kind: 'disc',
    mode: 'single',
    sampleId: 'sample-parasitized',
  },
];

function PlateCard({ plate, onLaunch, onImageLoad, desktopHoverHandlers }) {
  return (
    <button
      type="button"
      data-plate-card="true"
      onClick={() => onLaunch(plate.mode, plate.sampleId)}
      {...desktopHoverHandlers}
      className="group flex shrink-0 cursor-pointer flex-col text-left focus-visible:rounded-lg"
    >
      <div className="flex h-[320px] items-center justify-center rounded-[4px] bg-white p-7 shadow-[0_1px_2px_rgba(11,12,14,0.06),0_30px_60px_-28px_rgba(11,12,14,0.18)] transition-shadow duration-200 group-hover:shadow-[0_12px_36px_-16px_rgba(11,12,14,0.28)] sm:h-[380px] sm:p-8">
        {plate.kind === 'disc' ? (
          <div className="specimen-disc h-[220px] w-[220px] overflow-hidden sm:h-[296px] sm:w-[296px]">
            <img
              src={plate.src}
              alt={`${plate.title} — ${plate.label}`}
              onLoad={onImageLoad}
              draggable={false}
              className="aperture-mask h-full w-full select-none object-contain p-[5%] transition-transform duration-300 ease-out group-hover:-translate-y-1"
            />
          </div>
        ) : (
          <div className="print-frame w-[260px] sm:w-[400px] lg:w-[450px]">
            <img
              src={plate.src}
              alt={`${plate.title} — ${plate.label}`}
              onLoad={onImageLoad}
              draggable={false}
              className="aspect-[507/397] w-full select-none rounded-[2px] object-cover transition-transform duration-300 ease-out group-hover:-translate-y-1"
            />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
        <div>
          <span className="font-mono text-[11px] text-[#6E7178]">{plate.roman}</span>
          <h3 className="mt-0.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
            {plate.title}
          </h3>
          <p className="mt-0.5 font-mono text-[11px] text-[#6E7178]">{plate.label}</p>
        </div>
      </div>
    </button>
  );
}

function DesktopPinnedGallery({ onLaunchSpecimen }) {
  const wrapperRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(1200);
  const [activeIndex, setActiveIndex] = useState(1);

  // Local "Buka" floating cursor for gallery plates only
  const [cursorHovered, setCursorHovered] = useState(false);
  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const sx = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.35 });
  const sy = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.35 });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(0, track.scrollWidth - window.innerWidth + 48);
    setDistance(next);
  }, []);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    const ro = track ? new ResizeObserver(measure) : null;
    if (ro && track) ro.observe(track);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(PLATES.length, Math.max(1, Math.round(latest * (PLATES.length - 1)) + 1));
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useEffect(() => {
    const handleMove = (e) => {
      if (e.pointerType === 'touch') return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const onPlate = el instanceof Element && Boolean(el.closest('[data-plate-card="true"]'));
      if (onPlate) {
        rawX.set(e.clientX);
        rawY.set(e.clientY);
      }
      setCursorHovered((prev) => (prev === onPlate ? prev : onPlate));
    };

    const handleLeaveDoc = () => setCursorHovered(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeaveDoc);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeaveDoc);
    };
  }, [rawX, rawY]);

  const hoverHandlers = {
    onMouseEnter: (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setCursorHovered(true);
    },
    onMouseMove: (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setCursorHovered(true);
    },
    onMouseLeave: () => setCursorHovered(false),
  };

  return (
    <div
      ref={wrapperRef}
      style={{ height: `calc(${distance}px + 100vh)` }}
      className="relative bg-[#ECECE8]"
    >
      {/* Floating "Buka" circle cursor over plates */}
      <AnimatePresence>
        {cursorHovered && (
          <motion.div
            key="gallery-buka-cursor"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            style={{ x: sx, y: sy, willChange: 'transform, opacity' }}
            className="pointer-events-none fixed left-0 top-0 z-50"
          >
            <div className="flex h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B0C0E] text-xs font-medium text-white shadow-xl">
              Buka
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="sticky top-[57px] flex h-[calc(100vh-57px)] flex-col justify-between overflow-hidden pb-8 pt-8">
        <div className="mx-auto flex w-full max-w-7xl items-baseline justify-between gap-6 px-8">
          <h2 className="font-display text-[clamp(2.75rem,5.5vw,5rem)] font-light leading-[0.95] tracking-[-0.04em] text-[#0B0C0E]">
            <RevealLine>Koleksi spesimen</RevealLine>
          </h2>

          <span className="tabular-metric font-mono text-xs text-[#6E7178]">
            {String(activeIndex).padStart(2, '0')} / {String(PLATES.length).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center">
          <motion.div
            ref={trackRef}
            style={{ x, willChange: 'transform' }}
            className="flex w-max items-stretch gap-10 px-12"
          >
            {PLATES.map((plate) => (
              <PlateCard
                key={plate.roman}
                plate={plate}
                onLaunch={onLaunchSpecimen}
                onImageLoad={measure}
                desktopHoverHandlers={hoverHandlers}
              />
            ))}
          </motion.div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-8">
          <div className="h-px w-full overflow-hidden bg-black/[0.09]">
            <motion.div
              style={{ scaleX: scrollYProgress, transformOrigin: 'left' }}
              className="h-full w-full bg-[#0B0C0E]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StaticHorizontalGallery({ onLaunchSpecimen }) {
  return (
    <div className="bg-[#ECECE8] py-16 sm:py-24">
      <div className="mx-auto flex w-full max-w-7xl items-baseline justify-between gap-4 px-4 sm:px-8">
        <h2 className="font-display text-[clamp(2.5rem,7vw,4.5rem)] font-light leading-[0.96] tracking-[-0.04em] text-[#0B0C0E]">
          <RevealLine>Koleksi spesimen</RevealLine>
        </h2>
        <span className="tabular-metric font-mono text-xs text-[#6E7178]">01 — 05</span>
      </div>

      <div className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 sm:px-8">
        {PLATES.map((plate) => (
          <div key={plate.roman} className="w-[78vw] max-w-[340px] shrink-0 snap-center sm:w-auto sm:max-w-none">
            <PlateCard
              plate={plate}
              onLaunch={onLaunchSpecimen}
              desktopHoverHandlers={{}}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PlateGallery({ onLaunchSpecimen }) {
  const reduced = useReducedMotion();

  return (
    <section id="koleksi" data-sample="true" aria-label="Koleksi spesimen" className="bg-[#ECECE8]">
      {!reduced ? (
        <>
          <div className="hidden lg:block">
            <DesktopPinnedGallery onLaunchSpecimen={onLaunchSpecimen} />
          </div>
          <div className="lg:hidden">
            <StaticHorizontalGallery onLaunchSpecimen={onLaunchSpecimen} />
          </div>
        </>
      ) : (
        <StaticHorizontalGallery onLaunchSpecimen={onLaunchSpecimen} />
      )}
    </section>
  );
}
