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
  useVelocity,
} from 'motion/react';
import RevealLine from './RevealLine.jsx';

const STORIES = [
  {
    roman: 'I',
    title: 'Satu Tetes, Ribuan Sel',
    story:
      'Di balik satu tetes darah, ancaman malaria bersembunyi nyaris tak kasatmata di antara ribuan sel sehat.',
    src: '/visuals/story-01-droplet.webp',
    alt: 'Ilustrasi 3D aliran eritrosit translusen dengan satu sel berisiko malaria di tengahnya',
    mode: 'smear',
    sampleId: 'sample-smear',
  },
  {
    roman: 'II',
    title: 'Deteksi Sekejap YOLOv8n',
    story:
      'Detektor objek YOLOv8n memetakan posisi puluhan eritrosit pada apusan tipis secara serentak.',
    src: '/visuals/story-02-separation.webp',
    alt: 'Ilustrasi 3D eritrosit terpetakan cincin optik YOLOv8n di atas papan kaca',
    mode: 'smear',
    sampleId: 'sample-smear',
  },
  {
    roman: 'III',
    title: 'Verifikasi Ganda MobileNetV2',
    story:
      'Sinergi MobileNetV2 memeriksa tiap sel untuk menangkap pola cincin kromatin parasit yang paling samar.',
    src: '/visuals/story-03-recognition.webp',
    alt: 'Ilustrasi 3D eritrosit kristal di bawah lensa objektif kaca menampakkan cincin Giemsa crimson',
    mode: 'single',
    sampleId: 'sample-parasitized',
  },
  {
    roman: 'IV',
    title: 'Fokus yang Transparan',
    story:
      'Tanpa kotak hitam — peta pendaran Grad-CAM menyorot tepat alasan di balik setiap keputusan AI.',
    src: '/visuals/story-04-illumination.webp',
    alt: 'Ilustrasi 3D sorotan cahaya Grad-CAM di atas patung sel darah porselen',
    mode: 'single',
    sampleId: 'sample-parasitized',
  },
];

function StoryCard({ chapter, onLaunch, onImageLoad, desktopHoverHandlers }) {
  return (
    <button
      type="button"
      data-plate-card="true"
      onClick={() => onLaunch(chapter.mode, chapter.sampleId)}
      {...desktopHoverHandlers}
      className="group flex w-[78vw] max-w-[330px] shrink-0 cursor-pointer flex-col text-left focus-visible:rounded-lg sm:w-[400px] sm:max-w-none lg:w-[440px]"
    >
      <div className="w-full overflow-hidden rounded-[6px] bg-white p-4 shadow-[0_1px_2px_rgba(11,12,14,0.06),0_28px_56px_-26px_rgba(11,12,14,0.16)] transition-shadow duration-200 group-hover:shadow-[0_16px_40px_-16px_rgba(11,12,14,0.26)] sm:p-5">
        <div className="overflow-hidden rounded-[4px] bg-[#F5F5F2]">
          <img
            src={chapter.src}
            alt={chapter.alt}
            onLoad={onImageLoad}
            draggable={false}
            className="aspect-[4/3] w-full select-none object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        </div>
      </div>

      <div className="mt-4 px-1">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-[11px] text-[#B3245F]">{chapter.roman}</span>
          <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[#0B0C0E] sm:text-2xl">
            {chapter.title}
          </h3>
        </div>
        <p className="mt-1.5 max-w-[40ch] text-[13px] leading-relaxed text-[#3A3D42]">
          {chapter.story}
        </p>
      </div>
    </button>
  );
}

function DesktopPinnedGallery({ onLaunchSpecimen }) {
  const wrapperRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(1100);
  const [activeIndex, setActiveIndex] = useState(1);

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
    const idx = Math.min(STORIES.length, Math.max(1, Math.round(latest * (STORIES.length - 1)) + 1));
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const watermarkX = useTransform(scrollYProgress, [0, 1], ['8vw', '-8vw']);

  // Lando-inspired scroll-velocity momentum skew
  const scrollVel = useVelocity(scrollYProgress);
  const rawSkew = useTransform(scrollVel, [-1.4, 0, 1.4], [2.4, 0, -2.4]);
  const skewX = useSpring(rawSkew, { stiffness: 260, damping: 28 });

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

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeaveDoc);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeaveDoc);
    };
  }, [rawX, rawY]);

  const hoverHandlers = {
    onPointerEnter: (e) => {
      if (e.pointerType === 'touch') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setCursorHovered(true);
    },
    onPointerMove: (e) => {
      if (e.pointerType === 'touch') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setCursorHovered(true);
    },
    onPointerLeave: () => setCursorHovered(false),
  };

  return (
    <div
      ref={wrapperRef}
      style={{ height: `calc(${distance}px + 100vh)` }}
      className="relative"
    >
      {/* Floating "Buka" circle cursor over story plates */}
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
            className="pointer-events-none fixed left-0 top-0 z-[55]"
          >
            <div className="flex h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B0C0E] text-xs font-medium text-white shadow-xl">
              Buka
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="stone-stage-bg sticky top-[57px] flex h-[calc(100vh-57px)] flex-col justify-between overflow-hidden rounded-t-[36px] pb-7 pt-8 sm:rounded-t-[52px]">
        {/* Giant Parallax Background Watermark Numeral */}
        <motion.span
          aria-hidden="true"
          style={{ x: watermarkX, willChange: 'transform' }}
          className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 select-none font-display text-[22vw] font-semibold leading-none tracking-[-0.06em] text-black/[0.035]"
        >
          {String(activeIndex).padStart(2, '0')}
        </motion.span>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-baseline justify-between gap-6 px-8">
          <h2 className="font-display text-[clamp(2.5rem,4.6vw,4.25rem)] font-light leading-[0.95] tracking-[-0.04em] text-[#0B0C0E]">
            <RevealLine>Cerita di balik lensa</RevealLine>
          </h2>

          <span className="tabular-metric font-mono text-xs text-[#6E7178]">
            {String(activeIndex).padStart(2, '0')} / {String(STORIES.length).padStart(2, '0')}
          </span>
        </div>

        <div className="relative z-10 flex items-center">
          <motion.div
            ref={trackRef}
            style={{ x, skewX, willChange: 'transform' }}
            className="flex w-max items-start gap-10 px-12"
          >
            {STORIES.map((chapter) => (
              <StoryCard
                key={chapter.roman}
                chapter={chapter}
                onLaunch={onLaunchSpecimen}
                onImageLoad={measure}
                desktopHoverHandlers={hoverHandlers}
              />
            ))}
          </motion.div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-8">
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
    <div className="py-16 sm:py-24">
      <div className="mx-auto flex w-full max-w-7xl items-baseline justify-between gap-4 px-4 sm:px-8">
        <h2 className="font-display text-[clamp(2.25rem,7vw,4.25rem)] font-light leading-[0.96] tracking-[-0.04em] text-[#0B0C0E]">
          <RevealLine>Cerita di balik lensa</RevealLine>
        </h2>
        <span className="tabular-metric shrink-0 font-mono text-xs text-[#6E7178]">01 — 04</span>
      </div>

      <div className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 sm:px-8">
        {STORIES.map((chapter) => (
          <div key={chapter.roman} className="shrink-0 snap-center">
            <StoryCard
              chapter={chapter}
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
    <section
      id="cerita"
      aria-label="Cerita di balik lensa"
      className="stone-stage-bg relative z-20 -mt-12 rounded-t-[36px] shadow-[0_-28px_64px_-24px_rgba(11,12,14,0.16)] sm:-mt-16 sm:rounded-t-[52px]"
    >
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
