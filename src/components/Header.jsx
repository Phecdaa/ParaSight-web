import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Grid2x2, Microscope } from 'lucide-react';
import MagneticButton from './MagneticButton.jsx';

const STATUS_META = {
  checking: {
    dot: 'bg-amber-500 animate-pulse',
    label: 'Sync',
  },
  ready: {
    dot: 'bg-[#0F8A5F]',
    label: 'Online',
  },
  'no-model': {
    dot: 'bg-amber-500 animate-pulse',
    label: 'Sync',
  },
  down: {
    dot: 'bg-[#B3245F]',
    label: 'Offline',
  },
};

const TAB_SPRING = { type: 'spring', stiffness: 460, damping: 34 };

function GalleryMarkLogo() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="11" cy="11" r="10" stroke="#0B0C0E" strokeWidth="1.5" />
      <circle cx="11" cy="11" r="4" fill="#B3245F" />
    </svg>
  );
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
  const status = STATUS_META[health.state] || STATUS_META.checking;

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#F5F5F2]/80 text-[#0B0C0E] backdrop-blur-xl">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-x-2 px-3.5 py-2 sm:gap-x-3 sm:px-6 sm:py-2.5 ${
          isLanding ? 'flex-nowrap' : 'flex-wrap gap-y-2'
        }`}
      >
        {/* Left: Mark + Wordmark + Nav Pills */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-5">
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="flex min-h-[34px] min-w-0 items-center gap-1.5 rounded-md sm:gap-2"
          >
            <GalleryMarkLogo />
            <span className="font-display text-[16px] font-semibold tracking-tight text-[#0B0C0E] sm:text-[17px]">
              ParaSight
            </span>
          </a>

          <nav aria-label="Navigasi utama" className="flex items-center gap-0.5 sm:gap-1">
            {(isLanding
              ? [{ id: 'landing', href: '#beranda', label: 'Beranda', shortLabel: 'Beranda' }]
              : [
                  { id: 'landing', href: '#beranda', label: 'Beranda', shortLabel: 'Beranda' },
                  { id: 'workspace', href: '#skrining', label: 'Laboratorium', shortLabel: 'Lab' },
                ]
            ).map((link) => {
              const active = activeView === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.id);
                  }}
                  className={`relative inline-flex min-h-[32px] items-center rounded-full px-2.5 text-xs font-medium transition-colors duration-150 sm:px-3.5 ${
                    active ? 'text-white' : 'text-[#6E7178] hover:text-[#0B0C0E]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-nav-pill"
                      transition={TAB_SPRING}
                      className="absolute inset-0 rounded-full bg-[#0B0C0E]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 hidden sm:inline">{link.label}</span>
                  <span className="relative z-10 sm:hidden">{link.shortLabel}</span>
                </a>
              );
            })}

            {isLanding && (
              <a
                href="#cerita"
                className="hidden min-h-[32px] items-center rounded-full px-3 text-xs font-medium text-[#6E7178] transition-colors duration-150 hover:text-[#0B0C0E] sm:inline-flex"
              >
                Cerita
              </a>
            )}
          </nav>
        </div>

        {/* Center: Workspace Mode Segmented Control */}
        {!isLanding && (
          <div className="order-3 w-full sm:order-2 sm:w-auto">
            <div
              role="tablist"
              aria-label="Mode analisis spesimen"
              className="grid grid-cols-2 rounded-full border border-black/[0.06] bg-[#ECECE8] p-0.5 sm:inline-grid"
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
                    className={`relative inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors duration-150 sm:min-h-[32px] ${
                      active ? 'text-[#0B0C0E]' : 'text-[#6E7178] hover:text-[#0B0C0E]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workspace-mode-pill"
                        transition={TAB_SPRING}
                        className="absolute inset-0 rounded-full bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Right: Minimalist Status Pill, Guide & Primary CTA */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 sm:order-3 sm:gap-2">
          <button
            type="button"
            onClick={onRecheck}
            role="status"
            aria-live="polite"
            aria-label={`Status server: ${status.label}. Klik untuk periksa ulang`}
            title={`Server ${status.label} — klik untuk cek ulang`}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-black/[0.08] bg-white/80 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[#3A3D42] transition-colors duration-150 hover:border-black/[0.2] hover:text-[#0B0C0E] sm:h-[34px] sm:w-auto sm:px-3"
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
            <span className="hidden sm:inline">{status.label}</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="Buka panduan interpretasi"
            title="Panduan Interpretasi"
            className="btn-tool !h-8 !min-h-[32px] !w-8 !rounded-full !p-0 sm:!min-h-[34px] sm:!w-[34px]"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
          </button>

          {isLanding && (
            <MagneticButton
              onClick={onEnterWorkspace}
              className="btn-ink group !min-h-[32px] !px-3 !text-xs sm:!min-h-[36px] sm:!px-4"
            >
              <span className="sm:hidden">Lab</span>
              <span className="hidden sm:inline">Laboratorium</span>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </MagneticButton>
          )}
        </div>
      </div>
    </header>
  );
}
