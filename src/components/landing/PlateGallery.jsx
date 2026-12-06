import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import RevealLine from './RevealLine.jsx';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const STORIES = [
  {
    roman: 'I',
    index: '01',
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
    index: '02',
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
    index: '03',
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
    index: '04',
    title: 'Fokus yang Transparan',
    story:
      'Tanpa kotak hitam — peta pendaran Grad-CAM menyorot tepat alasan di balik setiap keputusan AI.',
    src: '/visuals/story-04-illumination.webp',
    alt: 'Ilustrasi 3D sorotan cahaya Grad-CAM di atas patung sel darah porselen',
    mode: 'single',
    sampleId: 'sample-parasitized',
  },
];

function DesktopStoryCard({ chapter, onLaunch, onImageLoad }) {
  return (
    <button
      type="button"
      data-plate-card="true"
      onClick={() => onLaunch(chapter.mode, chapter.sampleId)}
      className="group flex w-[440px] shrink-0 cursor-pointer flex-col text-left focus-visible:rounded-lg"
    >
      <div className="w-full overflow-hidden rounded-[6px] bg-white p-5 shadow-[0_1px_2px_rgba(11,12,14,0.06),0_28px_56px_-26px_rgba(11,12,14,0.16)] transition-shadow duration-200 group-hover:shadow-[0_16px_40px_-16px_rgba(11,12,14,0.26)]">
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
          <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0B0C0E]">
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

  const scrollVel = useVelocity(scrollYProgress);
  const rawSkew = useTransform(scrollVel, [-1.4, 0, 1.4], [2.4, 0, -2.4]);
  const skewX = useSpring(rawSkew, { stiffness: 260, damping: 28 });

  return (
    <div
      ref={wrapperRef}
      style={{ height: `calc(${distance}px + 100vh)` }}
      className="relative"
    >
      <div className="stone-stage-bg sticky top-[65px] flex h-[calc(100vh-65px)] flex-col justify-between overflow-hidden rounded-t-[52px] pb-7 pt-8">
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
              <DesktopStoryCard
                key={chapter.roman}
                chapter={chapter}
                onLaunch={onLaunchSpecimen}
                onImageLoad={measure}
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

/**
 * Immersive vertical scroll-revealed editorial deck for Mobile & Tablet (< lg),
 * replacing plain horizontal scrollbars with unmissable, thumb-friendly story cards.
 */
function MobileImmersiveStoryDeck({ onLaunchSpecimen, reduced }) {
  return (
    <div className="px-4 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto flex w-full max-w-2xl items-baseline justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E7178]">
            02 // NARASI OPTIK
          </p>
          <h2 className="mt-1.5 font-display text-[clamp(2.25rem,8vw,3.5rem)] font-light leading-[0.98] tracking-[-0.04em] text-[#0B0C0E]">
            <RevealLine>Cerita di balik lensa</RevealLine>
          </h2>
        </div>
        <span className="tabular-metric shrink-0 font-mono text-xs text-[#6E7178]">01 — 04</span>
      </div>

      <div className="mx-auto mt-8 flex w-full max-w-2xl flex-col gap-5">
        {STORIES.map((chapter) => (
          <motion.button
            key={chapter.roman}
            type="button"
            data-plate-card="true"
            onClick={() => onLaunchSpecimen(chapter.mode, chapter.sampleId)}
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.22 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="group w-full cursor-pointer overflow-hidden rounded-[22px] border border-black/[0.06] bg-white p-3.5 text-left shadow-[0_18px_40px_-24px_rgba(11,12,14,0.2)] transition-transform duration-200 active:scale-[0.985] sm:p-5"
          >
            <div className="overflow-hidden rounded-[14px] bg-[#F5F5F2]">
              <img
                src={chapter.src}
                alt={chapter.alt}
                draggable={false}
                className="aspect-[4/3] w-full select-none object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </div>

            <div className="mt-4 px-1">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-medium text-[#B3245F]">
                  {chapter.index} / 04 · {chapter.roman}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6E7178] transition-colors group-hover:text-[#0B0C0E]">
                  <span>Uji di Lab</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </span>
              </div>

              <h3 className="mt-1.5 font-display text-2xl font-medium tracking-[-0.025em] text-[#0B0C0E]">
                {chapter.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#3A3D42]">
                {chapter.story}
              </p>
            </div>
          </motion.button>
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
            <MobileImmersiveStoryDeck onLaunchSpecimen={onLaunchSpecimen} reduced={false} />
          </div>
        </>
      ) : (
        <MobileImmersiveStoryDeck onLaunchSpecimen={onLaunchSpecimen} reduced />
      )}
    </section>
  );
}
