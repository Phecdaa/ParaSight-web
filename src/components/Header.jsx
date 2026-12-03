import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Grid2x2,
  Loader2,
  Microscope,
  RefreshCw,
} from 'lucide-react';
import MagneticButton from './MagneticButton.jsx';

const STATUS_META = {
  checking: {
    dot: 'bg-amber-400',
    spin: true,
    label: 'Menghubungkan',
    shortLabel: 'Cek',
  },
  ready: {
    dot: 'bg-[#34D399]',
    spin: false,
    label: 'Server siap',
    shortLabel: 'Siap',
  },
  'no-model': {
    dot: 'bg-amber-400',
    spin: false,
    label: 'Memuat model',
    shortLabel: 'Memuat',
  },
  down: {
    dot: 'bg-[#FB7185]',
    spin: false,
    label: 'Server tidur',
    shortLabel: 'Tidur',
  },
};

const TAB_SPRING = { type: 'spring', stiffness: 460, damping: 34 };

function LeicaReticleLogo() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="14" cy="14" r="13" stroke="rgba(255,255,255,0.22)" />
      <circle cx="14" cy="14" r="7.5" stroke="#FAFAF8" strokeWidth="1.25" />
      <circle cx="14" cy="14" r="2.2" fill="#E11D48" />
      <line x1="14" y1="3" x2="14" y2="6.5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      <line x1="14" y1="21.5" x2="14" y2="25" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      <line x1="3" y1="14" x2="6.5" y2="14" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
      <line x1="21.5" y1="14" x2="25" y2="14" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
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
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050607]/95 text-[#FAFAF8]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6 sm:py-3">
        {/* Left: Wordmark + Primary View Links */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="flex min-h-[36px] min-w-0 items-center gap-2 rounded-md sm:min-h-[34px] sm:gap-2.5"
          >
            <LeicaReticleLogo />
            <span className="font-serif text-xl font-medium tracking-[0.01em] text-[#FAFAF8] sm:text-2xl">
              ParaSight
            </span>
          </a>

          <nav aria-label="Navigasi utama" className="flex items-center gap-0.5 sm:gap-1">
            {[
              { id: 'landing', href: '#beranda', label: 'Beranda', shortLabel: 'Beranda' },
              { id: 'workspace', href: '#skrining', label: 'Laboratorium', shortLabel: 'Lab' },
            ].map((link) => {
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
                  className={`relative inline-flex min-h-[36px] items-center rounded-full px-3 text-xs font-medium transition-colors duration-150 sm:min-h-[32px] sm:px-3.5 ${
                    active ? 'text-[#050607]' : 'text-[#9096A0] hover:text-[#FAFAF8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="monolith-nav-pill"
                      transition={TAB_SPRING}
                      className="absolute inset-0 rounded-full bg-[#FAFAF8]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 hidden sm:inline">{link.label}</span>
                  <span className="relative z-10 sm:hidden">{link.shortLabel}</span>
                </a>
              );
            })}

            {isLanding && (
              <>
                <a
                  href="#narasi-optik"
                  className="hidden min-h-[32px] items-center rounded-full px-3 text-xs font-medium text-[#9096A0] transition-colors duration-150 hover:text-[#FAFAF8] lg:inline-flex"
                >
                  Alur Optik
                </a>
                <a
                  href="#spesifikasi"
                  className="hidden min-h-[32px] items-center rounded-full px-3 text-xs font-medium text-[#9096A0] transition-colors duration-150 hover:text-[#FAFAF8] lg:inline-flex"
                >
                  Spesifikasi
                </a>
              </>
            )}
          </nav>
        </div>

        {/* Center: Mode Switcher inside Darkroom Laboratory */}
        {!isLanding && (
          <div className="order-3 w-full sm:order-2 sm:w-auto">
            <div
              role="tablist"
              aria-label="Mode analisis spesimen"
              className="grid grid-cols-2 rounded-full border border-white/[0.11] bg-[#0D0F12] p-0.5 sm:inline-grid"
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
                      active ? 'text-[#050607]' : 'text-[#9096A0] hover:text-[#FAFAF8]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workspace-mode-pill"
                        transition={TAB_SPRING}
                        className="absolute inset-0 rounded-full bg-[#FAFAF8]"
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

        {/* Right: Quiet Server Telemetry, Guide & Primary CTA */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
          <div
            role="status"
            aria-live="polite"
            aria-label={status.label}
            title={status.label}
            className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-white/[0.1] bg-[#0D0F12] px-2.5 py-1 text-[11px] font-medium text-[#E4E7EC] sm:px-3"
          >
            {status.spin ? (
              <Loader2 className="h-3 w-3 animate-spin text-amber-400" strokeWidth={2} aria-hidden="true" />
            ) : (
              <span className={`h-2 w-2 rounded-full ${status.dot}`} aria-hidden="true" />
            )}
            <span className="hidden xl:inline">{status.label}</span>
            <span className="hidden sm:inline xl:hidden">{status.shortLabel}</span>
          </div>

          {health.state === 'down' && onRecheck ? (
            <button
              type="button"
              onClick={onRecheck}
              className="btn-instrument !min-h-[34px] !rounded-full !px-3"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#FB7185]" strokeWidth={1.85} aria-hidden="true" />
              <span>Bangunkan</span>
            </button>
          ) : health.state !== 'checking' && onRecheck ? (
            <button
              type="button"
              onClick={onRecheck}
              aria-label="Periksa ulang status server"
              title="Periksa ulang status server"
              className="btn-instrument hidden !min-h-[36px] !w-[36px] !rounded-full !p-0 sm:inline-flex"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="Buka panduan interpretasi"
            title="Panduan Interpretasi"
            className={`btn-instrument !min-h-[36px] !rounded-full ${
              isLanding ? '!w-[36px] !p-0' : '!px-3'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            {!isLanding && <span className="hidden sm:inline">Panduan</span>}
          </button>

          {isLanding && (
            <MagneticButton
              onClick={onEnterWorkspace}
              className="btn-ivory group hidden !min-h-[36px] !px-4 !py-1.5 !text-xs sm:inline-flex"
            >
              <span>Buka Lab</span>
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
