import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, BookOpen, Grid2x2, Microscope } from 'lucide-react';
import MagneticButton from './MagneticButton.jsx';
import { ParaSightMonogram, ParaSightWordmark } from './BrandMark.jsx';

const STATUS_META = {
  checking: {
    dot: 'bg-amber-400 animate-pulse',
    label: 'SYNC',
  },
  ready: {
    dot: 'bg-emerald-400',
    label: 'ONLINE',
  },
  'no-model': {
    dot: 'bg-amber-400 animate-pulse',
    label: 'SYNC',
  },
  down: {
    dot: 'bg-[#E3407B]',
    label: 'SIAGA',
  },
};

const TAB_SPRING = { type: 'spring', stiffness: 480, damping: 36 };

/**
 * Tracks whether the top header band floats over any dark-themed section
 * (`[data-header-theme="dark"]`) so landing chrome flips seamlessly ink <-> porcelain.
 */
function useDarkHeaderDetection(enabled) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      setIsDark(false);
      return undefined;
    }

    let rafId = 0;
    const check = () => {
      rafId = 0;
      const probeY = 36;
      const darkEls = document.querySelectorAll('[data-header-theme="dark"]');
      let overDark = false;
      for (const el of darkEls) {
        const r = el.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          overDark = true;
          break;
        }
      }
      setIsDark((prev) => (prev === overDark ? prev : overDark));
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(check);
    };

    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  return isDark;
}

export default function Header({
  activeView,
  onNavigate,
  mode,
  onModeChange,
  health,
  onRecheck,
  onOpenGuide,
  onEnterWorkspace,
}) {
  const isLanding = activeView === 'landing';
  const isDarkSurface = useDarkHeaderDetection(isLanding);
  const status = STATUS_META[health.state] || STATUS_META.checking;

  // Landing: Floating, borderless, adaptive editorial header (landonorris.com inspired)
  if (isLanding) {
    return (
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          isDarkSurface
            ? 'bg-gradient-to-b from-[#0B0C0E]/85 via-[#0B0C0E]/35 to-transparent'
            : 'bg-gradient-to-b from-porcelain/85 via-porcelain/35 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-10 sm:py-5">
          {/* Left: Bespoke Monogram + Architectural Wordmark */}
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="pointer-events-auto group inline-flex min-h-[44px] items-center gap-3 transition-opacity duration-150 hover:opacity-85"
          >
            <ParaSightMonogram inverted={isDarkSurface} size={28} />
            <ParaSightWordmark inverted={isDarkSurface} />
          </a>

          {/* Right: Clean Borderless Editorial Links + Sharp Laboratorium CTA */}
          <nav
            aria-label="Navigasi utama"
            className="pointer-events-auto flex items-center gap-3 sm:gap-7"
          >
            <a
              href="#dokumentasi"
              className={`hidden min-h-[40px] items-center font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-200 sm:inline-flex ${
                isDarkSurface
                  ? 'text-white/70 hover:text-white'
                  : 'text-graphite hover:text-ink'
              }`}
            >
              Dokumentasi
            </a>

            <button
              type="button"
              onClick={onOpenGuide}
              className={`hidden min-h-[40px] cursor-pointer items-center font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-200 sm:inline-flex ${
                isDarkSurface
                  ? 'text-white/70 hover:text-white'
                  : 'text-graphite hover:text-ink'
              }`}
            >
              Panduan
            </button>

            <MagneticButton
              onClick={onEnterWorkspace}
              className={`group inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-[background-color,color,transform] duration-150 active:scale-[0.97] sm:min-h-[38px] sm:px-5 ${
                isDarkSurface
                  ? 'bg-porcelain text-ink hover:bg-white'
                  : 'bg-ink text-porcelain hover:bg-[#1E2024]'
              }`}
            >
              <span>Laboratorium</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </MagneticButton>
          </nav>
        </div>
      </header>
    );
  }

  // Workspace (#skrining): Calm, Tactile Obsidian Darkroom Top Bar
  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-white/[0.08] bg-[#0B0C0E] text-porcelain lg:static">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6">
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('landing');
          }}
          title="Kembali ke beranda"
          className="group inline-flex min-h-[44px] min-w-0 items-center gap-2.5 pr-1 transition-opacity duration-150 hover:opacity-85 sm:min-h-[36px]"
        >
          <ParaSightMonogram inverted size={24} />
          <ParaSightWordmark inverted suffix="LAB" compact />
        </a>

        {/* Center: Tactile Segmented Mode Pill */}
        <div className="order-3 w-full sm:order-2 sm:w-auto">
          <div
            role="tablist"
            aria-label="Mode analisis spesimen"
            className="grid grid-cols-2 rounded-full border border-white/[0.1] bg-[#121418] p-0.5 sm:inline-grid"
          >
            {[
              { key: 'single', label: 'Sel Tunggal', Icon: Microscope },
              { key: 'smear', label: 'Apusan Multi-Sel', Icon: Grid2x2 },
            ].map(({ key, label, Icon }) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModeChange(key)}
                  className={`relative inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors duration-150 sm:min-h-[34px] ${
                    active ? 'text-ink' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workspace-mode-pill"
                      transition={TAB_SPRING}
                      className="absolute inset-0 rounded-full bg-porcelain shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className="relative z-10 h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Quiet Engine Status + Single Guide Trigger */}
        <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onRecheck}
            aria-label={`Status mesin AI: ${status.label}. Klik untuk periksa ulang`}
            title={`Mesin AI ${status.label} — klik untuk periksa ulang`}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/[0.1] bg-[#121418] px-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-white/75 transition-[border-color,color,transform] duration-150 hover:border-white/[0.24] hover:text-white active:scale-[0.97] sm:min-h-[36px]"
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
            <span role="status" aria-live="polite">
              {status.label}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="Buka panduan interpretasi"
            title="Panduan Interpretasi"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#121418] text-white/75 transition-[border-color,color,transform] duration-150 hover:border-white/[0.24] hover:text-white active:scale-[0.97] sm:h-9 sm:w-9"
          >
            <BookOpen className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
