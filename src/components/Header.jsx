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
    <span className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/[0.12] bg-white shadow-[0_2px_8px_-4px_rgba(11,12,14,0.2)]">
      <svg
        width="20"
        height="20"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="11" cy="11" r="8.5" stroke="#0B0C0E" strokeWidth="1.25" strokeOpacity="0.85" />
        <circle cx="11" cy="11" r="3.6" fill="#B3245F" />
      </svg>
    </span>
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
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#F5F5F2]/85 text-[#0B0C0E] backdrop-blur-xl">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-x-2 px-3.5 py-2.5 sm:gap-x-4 sm:px-6 ${
          isLanding ? 'flex-nowrap' : 'flex-wrap gap-y-2'
        }`}
      >
        {/* Left: Refined Brand Signature + Cohesive Glass-Porcelain Nav Capsule */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="group flex min-h-[36px] min-w-0 items-center gap-2 rounded-full pr-1 transition-opacity duration-150 hover:opacity-85"
          >
            <GalleryMarkLogo />
            <span className="flex items-baseline text-[#0B0C0E]">
              <span className="font-display text-[17px] font-medium tracking-[-0.03em] sm:text-[18px]">
                Para
              </span>
              <span className="font-serif text-[21px] font-normal italic leading-none tracking-[-0.01em] sm:text-[22px]">
                Sight
              </span>
            </span>
          </a>

          <span aria-hidden="true" className="hidden h-4 w-px bg-black/[0.1] sm:block" />

          <nav
            aria-label="Navigasi utama"
            className={`${
              isLanding ? 'hidden sm:inline-flex' : 'inline-flex'
            } items-center gap-0.5 rounded-full border border-black/[0.08] bg-white/80 p-1 shadow-[0_2px_10px_-4px_rgba(11,12,14,0.08)]`}
          >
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
                  className={`relative inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-150 sm:px-3.5 ${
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
                  {active && (
                    <span
                      aria-hidden="true"
                      className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#B3245F]"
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
                className="inline-flex min-h-[30px] items-center rounded-full px-3.5 text-xs font-medium text-[#6E7178] transition-colors duration-150 hover:bg-black/[0.04] hover:text-[#0B0C0E]"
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

        {/* Right: Minimalist Status Pill, Guide & Prominent Tactile Laboratorium CTA */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 sm:order-3 sm:gap-2.5">
          <button
            type="button"
            onClick={onRecheck}
            role="status"
            aria-live="polite"
            aria-label={`Status server: ${status.label}. Klik untuk periksa ulang`}
            title={`Server ${status.label} — klik untuk cek ulang`}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-black/[0.08] bg-white/80 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[#3A3D42] transition-colors duration-150 hover:border-black/[0.2] hover:text-[#0B0C0E] sm:h-[38px] sm:w-auto sm:px-3.5"
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
            <span className="hidden sm:inline">{status.label}</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="Buka panduan interpretasi"
            title="Panduan Interpretasi"
            className="btn-tool !h-9 !min-h-[36px] !w-9 !rounded-full !p-0 sm:!h-[38px] sm:!w-[38px]"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
          </button>

          {isLanding && (
            <MagneticButton
              onClick={onEnterWorkspace}
              className="group inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-full bg-[#0B0C0E] pl-4 pr-1.5 text-xs font-medium text-white shadow-[0_10px_24px_-10px_rgba(11,12,14,0.5)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#191B1F] hover:shadow-[0_14px_28px_-10px_rgba(179,36,95,0.45)] active:scale-[0.98] sm:min-h-[44px] sm:gap-3 sm:pl-5 sm:pr-2 sm:text-[13px]"
            >
              <span className="sm:hidden">Buka Lab</span>
              <span className="hidden sm:inline">Laboratorium</span>
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-200 group-hover:bg-[#B3245F]"
              >
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                />
              </span>
            </MagneticButton>
          )}
        </div>
      </div>
    </header>
  );
}
