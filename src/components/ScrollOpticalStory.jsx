import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowRight, MoveHorizontal } from 'lucide-react';
import MagneticButton from './MagneticButton.jsx';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const CHAPTERS = [
  {
    id: 'raw',
    step: '01',
    headingPlain: 'Satu ',
    headingItalic: 'apusan.',
    line: 'Bidang pandang apusan darah tipis pewarnaan Giemsa.',
    metric: '507×397 px · Monolayer',
    launchMode: 'smear',
    launchSampleId: 'sample-smear',
    cta: 'Uji apusan ini',
  },
  {
    id: 'watershed',
    step: '02',
    headingPlain: 'Setiap sel ',
    headingItalic: 'dipetakan.',
    line: 'Marker-Controlled Watershed memisahkan 28 eritrosit sekaligus.',
    metric: '11 terinfeksi · 17 normal · 39,3%',
    launchMode: 'smear',
    launchSampleId: 'sample-smear',
    cta: 'Buka peta apusan',
  },
  {
    id: 'gradcam',
    step: '03',
    headingPlain: 'Fokus yang ',
    headingItalic: 'terlihat.',
    line: 'Grad-CAM menyorot cincin kromatin parasit di dalam sel.',
    metric: 'Keyakinan 99,8% · Sigmoid 0,002',
    launchMode: 'single',
    launchSampleId: 'sample-parasitized',
    cta: 'Buka inspektor sel',
  },
];

function TouchWipeCard({
  leftSrc,
  rightSrc,
  leftAlt,
  rightAlt,
  leftLabel,
  rightLabel,
  sliderId,
  circular = false,
  initialPos = 45,
}) {
  const [pos, setPos] = useState(initialPos);
  const [dragging, setDragging] = useState(false);
  const ref = useRef(null);

  const setFromClientX = (clientX) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    setPos(Math.min(100, Math.max(0, Math.round(((clientX - rect.left) / rect.width) * 100))));
  };

  return (
    <div className="flex w-full select-none flex-col items-center">
      <div className={`relative w-full ${circular ? 'max-w-[290px]' : 'max-w-[480px]'}`}>
        {circular && (
          <>
            <span className="pointer-events-none absolute left-0 top-0 z-20 rounded-full border border-white/15 bg-[#050607]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#FAFAF8]">
              {leftLabel}
            </span>
            <span className="pointer-events-none absolute right-0 top-0 z-20 rounded-full bg-[#E11D48] px-2.5 py-0.5 font-mono text-[10px] text-white">
              {rightLabel}
            </span>
          </>
        )}

        <div
          ref={ref}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setDragging(true);
            setFromClientX(e.clientX);
          }}
          onPointerMove={(e) => dragging && setFromClientX(e.clientX)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className={`relative w-full overflow-hidden touch-none cursor-ew-resize ${
            circular
              ? 'eyepiece-monolith aspect-square rounded-full'
              : 'aspect-[507/397] rounded-xl border border-white/15 bg-[#0A0C0F]'
          }`}
        >
          <img
            src={rightSrc}
            alt={rightAlt}
            draggable={false}
            className={`pointer-events-none h-full w-full ${
              circular ? 'aperture-mask object-contain p-3' : 'object-cover'
            }`}
          />
          <img
            src={leftSrc}
            alt={leftAlt}
            draggable={false}
            className={`pointer-events-none absolute inset-0 h-full w-full ${
              circular ? 'aperture-mask object-contain p-3' : 'object-cover'
            }`}
            style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          />
          {!circular && (
            <>
              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#050607]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#FAFAF8]">
                {leftLabel}
              </span>
              <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#E11D48] px-2.5 py-0.5 font-mono text-[10px] text-white">
                {rightLabel}
              </span>
            </>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-px bg-[#FAFAF8]"
            style={{ left: `${pos}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#050607] text-[#FAFAF8] shadow-xl">
              <MoveHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
            </div>
          </div>
        </div>
      </div>

      <div className={`mt-4 flex w-full items-center gap-3 ${circular ? 'max-w-[290px]' : 'max-w-[480px]'}`}>
        <label htmlFor={sliderId} className="shrink-0 font-mono text-[11px] text-[#9096A0]">
          Geser
        </label>
        <input
          id={sliderId}
          type="range"
          min="0"
          max="100"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="optical-range flex-1"
        />
        <span className="tabular-metric w-9 text-right font-mono text-[11px] text-[#FAFAF8]">
          {pos}%
        </span>
      </div>
    </div>
  );
}

export default function ScrollOpticalStory({ onLaunchSpecimen }) {
  const storyRef = useRef(null);
  const reduced = useReducedMotion();
  const [chapterIdx, setChapterIdx] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(1);

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = latest < 0.34 ? 0 : latest < 0.68 ? 1 : 2;
    setChapterIdx((prev) => (prev === next ? prev : next));
  });

  // Scroll-driven optical scanner wipe: reveals Watershed (0.22 -> 0.58)
  const watershedClip = useTransform(
    scrollYProgress,
    [0.2, 0.58],
    ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']
  );
  const watershedLineX = useTransform(scrollYProgress, [0.2, 0.58], ['0%', '100%']);
  const watershedLineOpacity = useTransform(
    scrollYProgress,
    [0.18, 0.24, 0.55, 0.62],
    [0, 1, 1, 0]
  );

  // Stage transition from smear plane to circular Grad-CAM eyepiece (0.64 -> 0.74)
  const smearOpacity = useTransform(scrollYProgress, [0.62, 0.72], [1, 0]);
  const smearScale = useTransform(scrollYProgress, [0, 0.64, 0.72], [0.95, 1, 1.04]);
  const camOpacity = useTransform(scrollYProgress, [0.66, 0.76], [0, 1]);
  const camScale = useTransform(scrollYProgress, [0.66, 0.78], [0.92, 1]);

  // Scroll-driven Grad-CAM reveal wipe across the single erythrocyte (0.72 -> 0.96)
  const gradcamClip = useTransform(
    scrollYProgress,
    [0.72, 0.96],
    ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']
  );
  const gradcamLineX = useTransform(scrollYProgress, [0.72, 0.96], ['0%', '100%']);
  const gradcamLineOpacity = useTransform(
    scrollYProgress,
    [0.7, 0.75, 0.94, 0.99],
    [0, 1, 1, 0]
  );

  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const jumpToChapter = (idx) => {
    const el = storyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targets = [0.05, 0.5, 0.92];
    window.scrollTo({
      top: top + scrollable * targets[idx],
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const activeChapter = CHAPTERS[chapterIdx];
  const mobileChapter = CHAPTERS[mobileIdx];

  return (
    <section
      id="narasi-optik"
      data-sample="true"
      aria-label="Narasi optik cara kerja ParaSight"
      className="relative border-t border-white/[0.08] bg-[#050607] text-[#FAFAF8]"
    >
      {/* DESKTOP (lg+ & normal motion): Sticky Scroll-Choreographed Optical Scanner */}
      {!reduced && (
        <div ref={storyRef} className="relative hidden h-[270vh] lg:block">
          <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
            <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)_28px] items-center gap-10 px-6 xl:gap-14">
              {/* Left: Editorial Serif Narrative & Direct Chapter Switcher */}
              <div className="flex flex-col justify-between">
                <div className="flex items-center gap-3">
                  {CHAPTERS.map((ch, idx) => {
                    const active = idx === chapterIdx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => jumpToChapter(idx)}
                        className={`tabular-metric cursor-pointer rounded-full px-3 py-1 font-mono text-xs transition-colors duration-150 ${
                          active
                            ? 'bg-[#FAFAF8] font-medium text-[#050607]'
                            : 'border border-white/15 text-[#9096A0] hover:border-white/35 hover:text-[#FAFAF8]'
                        }`}
                      >
                        {ch.step}
                      </button>
                    );
                  })}
                  <span className="font-mono text-[11px] text-[#9096A0]">
                    Sampel referensi
                  </span>
                </div>

                <div className="mt-10 min-h-[210px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeChapter.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    >
                      <h2 className="font-serif text-6xl font-light leading-[0.95] tracking-[-0.02em] text-[#FAFAF8] xl:text-7xl">
                        {activeChapter.headingPlain}
                        <em className="italic font-light">{activeChapter.headingItalic}</em>
                      </h2>
                      <p className="mt-5 max-w-[34ch] text-base leading-relaxed text-[#9096A0]">
                        {activeChapter.line}
                      </p>
                      <p className="tabular-metric mt-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-[#FAFAF8]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            activeChapter.id === 'raw' ? 'bg-[#FAFAF8]' : 'bg-[#FB7185]'
                          }`}
                        />
                        <span>{activeChapter.metric}</span>
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-8">
                  <MagneticButton
                    onClick={() =>
                      onLaunchSpecimen(activeChapter.launchMode, activeChapter.launchSampleId)
                    }
                    className="btn-ivory group"
                  >
                    <span>{activeChapter.cta}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </MagneticButton>
                </div>
              </div>

              {/* Center-Right: Monumental Scroll-Driven Optical Plate */}
              <div className="relative flex h-[540px] w-full items-center justify-center rounded-2xl border border-white/[0.09] bg-[#090B0E] p-8 shadow-2xl">
                {/* Corner Leica Viewfinder Brackets */}
                <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-3.5 w-3.5 border-l border-t border-white/25" />
                <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-3.5 w-3.5 border-r border-t border-white/25" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-3.5 w-3.5 border-b border-l border-white/25" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-3.5 w-3.5 border-b border-r border-white/25" />

                {/* Layer A: Raw Smear + Scroll-Wiped Watershed Segmentation */}
                <motion.div
                  style={{ opacity: smearOpacity, scale: smearScale, willChange: 'transform, opacity' }}
                  className="absolute inset-8 flex items-center justify-center"
                >
                  <div className="relative aspect-[507/397] w-full max-w-[540px] overflow-hidden rounded-xl border border-white/15 bg-[#050607] shadow-2xl">
                    <img
                      src="/samples/smear_sample.jpg"
                      alt="Citra apusan darah tipis asli pewarnaan Giemsa"
                      className="h-full w-full object-cover"
                    />

                    <motion.img
                      src="/samples/smear_annotated.jpg"
                      alt="Segmentasi Watershed mendeteksi 28 sel dan 11 sel terinfeksi"
                      style={{ clipPath: watershedClip, willChange: 'clip-path' }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />

                    {/* Luminous optical laser scan bar */}
                    <motion.div
                      aria-hidden="true"
                      style={{ left: watershedLineX, opacity: watershedLineOpacity }}
                      className="pointer-events-none absolute inset-y-0 z-10 w-px bg-[#FAFAF8] shadow-[0_0_16px_2px_rgba(250,250,248,0.65)]"
                    />

                    <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#050607]/85 px-2.5 py-0.5 font-mono text-[10px] text-[#FAFAF8]">
                      Asli · Giemsa
                    </span>
                    <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#E11D48] px-2.5 py-0.5 font-mono text-[10px] text-white">
                      Watershed · 28 sel
                    </span>
                  </div>
                </motion.div>

                {/* Layer B: Circular Single-Cell Eyepiece + Scroll-Wiped Grad-CAM */}
                <motion.div
                  style={{ opacity: camOpacity, scale: camScale, willChange: 'transform, opacity' }}
                  className="pointer-events-none absolute inset-8 flex flex-col items-center justify-center"
                >
                  <div className="relative w-full max-w-[360px]">
                    <span className="absolute left-0 top-0 z-20 rounded-full border border-white/15 bg-[#050607]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#FAFAF8]">
                      Asli
                    </span>
                    <span className="absolute right-0 top-0 z-20 rounded-full bg-[#E11D48] px-2.5 py-0.5 font-mono text-[10px] text-white">
                      Grad-CAM
                    </span>

                    <div className="eyepiece-monolith relative aspect-square w-full overflow-hidden rounded-full">
                      <img
                        src="/samples/parasitized.png"
                        alt="Eritrosit terinfeksi asli"
                        className="aperture-mask h-full w-full object-contain p-4"
                      />
                      <motion.img
                        src="/samples/parasitized_gradcam.png"
                        alt="Peta fokus Grad-CAM menyorot cincin kromatin parasit"
                        style={{ clipPath: gradcamClip, willChange: 'clip-path' }}
                        className="aperture-mask absolute inset-0 h-full w-full object-contain p-4"
                      />
                      <motion.div
                        aria-hidden="true"
                        style={{ left: gradcamLineX, opacity: gradcamLineOpacity }}
                        className="pointer-events-none absolute inset-y-0 z-10 w-px bg-[#FAFAF8] shadow-[0_0_16px_2px_rgba(250,250,248,0.65)]"
                      />
                    </div>
                  </div>
                </motion.div>

                <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-center font-mono text-[10px] tracking-[0.14em] text-[#9096A0]">
                  {chapterIdx < 2 ? 'GULIR UNTUK MEMINDAI' : 'MOBILENETV2 · SAMPEL REFERENSI'}
                </p>
              </div>

              {/* Right Edge: Razor-Thin Optical Scroll Progress Scale */}
              <div
                aria-hidden="true"
                className="flex h-[260px] flex-col items-center justify-between"
              >
                <span className="font-mono text-[10px] text-[#9096A0]">01</span>
                <div className="relative h-full w-px overflow-hidden bg-white/15 my-3">
                  <motion.div
                    style={{ scaleY: progressScaleY, transformOrigin: 'top' }}
                    className="h-full w-full bg-[#FAFAF8]"
                  />
                </div>
                <span className="font-mono text-[10px] text-[#9096A0]">03</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE (< lg) & REDUCED MOTION: Direct Interactive Darkroom Chapter Deck */}
      <div className={`${reduced ? 'block' : 'lg:hidden'} mx-auto w-full max-w-2xl px-4 py-16 sm:px-6`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-4xl font-light tracking-[-0.02em] text-[#FAFAF8]">
            {mobileChapter.headingPlain}
            <em className="italic font-light">{mobileChapter.headingItalic}</em>
          </h2>
          <span className="font-mono text-[11px] text-[#9096A0]">Sampel referensi</span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#9096A0]">
          {mobileChapter.line}
        </p>

        <div
          role="tablist"
          aria-label="Pilih tahap narasi optik"
          className="mt-6 grid grid-cols-3 gap-1.5 rounded-full border border-white/[0.11] bg-[#0D0F12] p-1"
        >
          {CHAPTERS.map((ch, idx) => {
            const active = idx === mobileIdx;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileIdx(idx)}
                className={`min-h-[40px] cursor-pointer rounded-full px-2 font-mono text-xs ${
                  active
                    ? 'bg-[#FAFAF8] font-medium text-[#050607]'
                    : 'text-[#9096A0] hover:text-[#FAFAF8]'
                }`}
              >
                {ch.step} {ch.id === 'raw' ? 'Asli' : ch.id === 'watershed' ? 'Watershed' : 'Grad-CAM'}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-white/[0.09] bg-[#090B0E] p-4 sm:p-6">
          {mobileChapter.id === 'raw' && (
            <div className="mx-auto max-w-[480px] overflow-hidden rounded-xl border border-white/15 bg-[#050607]">
              <img
                src="/samples/smear_sample.jpg"
                alt="Citra apusan darah tipis asli pewarnaan Giemsa"
                className="aspect-[507/397] w-full object-cover"
              />
            </div>
          )}

          {mobileChapter.id === 'watershed' && (
            <TouchWipeCard
              leftSrc="/samples/smear_sample.jpg"
              rightSrc="/samples/smear_annotated.jpg"
              leftAlt="Apusan darah tipis asli"
              rightAlt="Hasil segmentasi Watershed 28 sel"
              leftLabel="Asli"
              rightLabel="Watershed"
              sliderId="mobile-watershed-wipe"
              initialPos={42}
            />
          )}

          {mobileChapter.id === 'gradcam' && (
            <TouchWipeCard
              leftSrc="/samples/parasitized.png"
              rightSrc="/samples/parasitized_gradcam.png"
              leftAlt="Eritrosit asli"
              rightAlt="Peta fokus Grad-CAM"
              leftLabel="Asli"
              rightLabel="Grad-CAM"
              sliderId="mobile-gradcam-wipe"
              circular
              initialPos={46}
            />
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <span className="tabular-metric font-mono text-xs text-[#9096A0]">
              {mobileChapter.metric}
            </span>
            <button
              type="button"
              onClick={() =>
                onLaunchSpecimen(mobileChapter.launchMode, mobileChapter.launchSampleId)
              }
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#FAFAF8]"
            >
              <span>{mobileChapter.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
