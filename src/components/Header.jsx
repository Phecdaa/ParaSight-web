import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Grid2x2,
  Loader2,
  Microscope,
  RefreshCw,
  ServerOff,
} from 'lucide-react';

const STATUS_META = {
  checking: {
    Icon: Loader2,
    lightIcon: 'animate-spin text-[#B45309]',
    lightPill: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    darkIcon: 'animate-spin text-amber-300',
    darkPill: 'border-amber-300/25 bg-amber-400/15 text-amber-100',
    label: 'Menghubungkan…',
    shortLabel: 'Memeriksa…',
  },
  ready: {
    Icon: CheckCircle2,
    lightIcon: 'text-[#047857]',
    lightPill: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
    darkIcon: 'text-emerald-300',
    darkPill: 'border-emerald-300/25 bg-emerald-400/15 text-emerald-100',
    label: 'Server siap',
    shortLabel: 'Siap',
  },
  'no-model': {
    Icon: Clock,
    lightIcon: 'text-[#B45309]',
    lightPill: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    darkIcon: 'text-amber-300',
    darkPill: 'border-amber-300/25 bg-amber-400/15 text-amber-100',
    label: 'Memuat model…',
    shortLabel: 'Memuat',
  },
  down: {
    Icon: ServerOff,
    lightIcon: 'text-[#B45309]',
    lightPill: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    darkIcon: 'text-amber-300',
    darkPill: 'border-amber-300/25 bg-amber-400/15 text-amber-100',
    label: 'Server tidur',
    shortLabel: 'Tidur',
  },
};

const TAB_SPRING = { type: 'spring', stiffness: 460, damping: 34 };

function OpticalReticleMark({ dark = false }) {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="15"
        cy="15"
        r="13.5"
        fill={dark ? '#0B252C' : '#F2F6F8'}
        stroke={dark ? 'rgba(255,255,255,0.2)' : '#D4DFE4'}
      />
      <circle
        cx="15"
        cy="15"
        r="8"
        stroke={dark ? '#FFFFFF' : '#0F1D22'}
        strokeWidth="1.5"
      />
      <circle cx="15" cy="15" r="2.5" fill={dark ? '#7DD3FC' : '#0E7490'} />
      <line
        x1="15"
        y1="3.5"
        x2="15"
        y2="7.5"
        stroke={dark ? '#9CC2CC' : '#445860'}
        strokeWidth="1.35"
      />
      <line
        x1="15"
        y1="22.5"
        x2="15"
        y2="26.5"
        stroke={dark ? '#9CC2CC' : '#445860'}
        strokeWidth="1.35"
      />
      <line
        x1="3.5"
        y1="15"
        x2="7.5"
        y2="15"
        stroke={dark ? '#9CC2CC' : '#445860'}
        strokeWidth="1.35"
      />
      <line
        x1="22.5"
        y1="15"
        x2="26.5"
        y2="15"
        stroke={dark ? '#9CC2CC' : '#445860'}
        strokeWidth="1.35"
      />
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
  const StatusIcon = status.Icon;

  const darkIconBtn =
    'inline-flex min-h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#B8D4DC] transition-colors duration-150 hover:border-white/25 hover:bg-white/10 hover:text-white sm:min-h-[34px] sm:w-[34px]';

  return (
    <header
      className={
        isLanding
          ? 'header-dark surface-deep relative z-30'
          : 'relative z-30 border-b border-[#0F1D22]/[0.07] bg-white/95'
      }
      style={
        isLanding
          ? undefined
          : { boxShadow: '0 1px 14px -6px rgba(11, 37, 44, 0.06)' }
      }
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-2.5 sm:px-6">
        {/* Brand + Primary View Links */}
        <div className="flex min-w-0 items-center gap-4">
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-md sm:min-h-[36px]"
          >
            <OpticalReticleMark dark={isLanding} />
            <span
              className={`font-display text-lg font-bold tracking-tight ${
                isLanding ? 'text-white' : 'text-[#0F1D22]'
              }`}
            >
              ParaSight
            </span>
          </a>

          <nav aria-label="Navigasi utama" className="flex items-center gap-1">
            {[
              { id: 'landing', href: '#beranda', label: 'Beranda' },
              { id: 'workspace', href: '#skrining', label: 'Skrining' },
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
                  className={`relative inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-semibold transition-colors duration-150 sm:min-h-[34px] ${
                    isLanding
                      ? active
                        ? 'text-white'
                        : 'text-[#9CC2CC] hover:text-white'
                      : active
                        ? 'text-[#0F1D22]'
                        : 'text-[#445860] hover:text-[#0F1D22]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="header-nav-pill"
                      transition={TAB_SPRING}
                      className={`absolute inset-0 rounded-md ${
                        isLanding ? 'bg-white/10' : 'bg-[#EBF1F4]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}

            {isLanding && (
              <a
                href="#spesifikasi"
                className="hidden min-h-[34px] items-center rounded-md px-2.5 text-sm font-medium text-[#9CC2CC] transition-colors duration-150 hover:text-white lg:inline-flex"
              >
                Spesifikasi
              </a>
            )}
          </nav>
        </div>

        {/* Workspace Mode Switcher with Shared Spring Pill */}
        {!isLanding && (
          <div className="order-3 w-full sm:order-2 sm:w-auto">
            <div
              role="tablist"
              aria-label="Mode analisis spesimen"
              className="grid grid-cols-2 rounded-md border border-[#DCE4E8] bg-[#EBF1F4] p-0.5 sm:inline-grid"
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
                    className={`relative inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded px-3 text-xs font-semibold transition-colors duration-150 sm:min-h-[32px] ${
                      active ? 'text-[#0F1D22]' : 'text-[#445860] hover:text-[#0F1D22]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workspace-mode-pill"
                        transition={TAB_SPRING}
                        className="absolute inset-0 rounded bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#0E7490]"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Backend Status, Guide, and Landing Primary CTA */}
        <div className="order-2 flex flex-wrap items-center gap-2 sm:order-3">
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
              isLanding ? status.darkPill : status.lightPill
            }`}
          >
            <StatusIcon
              className={`h-3.5 w-3.5 shrink-0 ${
                isLanding ? status.darkIcon : status.lightIcon
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="hidden xl:inline">{status.label}</span>
            <span className="xl:hidden">{status.shortLabel}</span>
          </div>

          {health.state === 'down' && onRecheck ? (
            <button
              type="button"
              onClick={onRecheck}
              className={
                isLanding
                  ? 'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-[#B8D4DC] transition-colors duration-150 hover:border-white/25 hover:bg-white/10 hover:text-white sm:min-h-[34px]'
                  : 'btn-secondary !min-h-[44px] !px-2.5 !text-xs sm:!min-h-[34px]'
              }
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLanding ? 'text-[#7DD3FC]' : 'text-[#0E7490]'}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span>Bangunkan</span>
            </button>
          ) : health.state !== 'checking' && onRecheck ? (
            <button
              type="button"
              onClick={onRecheck}
              aria-label="Periksa ulang status server"
              title="Periksa ulang status server"
              className={
                isLanding
                  ? darkIconBtn
                  : 'btn-secondary !min-h-[44px] !w-[44px] !px-0 sm:!min-h-[34px] sm:!w-[34px]'
              }
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLanding ? '' : 'text-[#445860]'}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenGuide}
            className={
              isLanding
                ? darkIconBtn
                : 'btn-secondary !min-h-[44px] !px-2.5 sm:!min-h-[34px]'
            }
            aria-label="Buka panduan interpretasi"
            title="Panduan Interpretasi"
          >
            <BookOpen
              className={`h-3.5 w-3.5 ${isLanding ? '' : 'text-[#0E7490]'}`}
              strokeWidth={1.85}
              aria-hidden="true"
            />
            {!isLanding && <span className="hidden sm:inline">Panduan</span>}
          </button>

          {isLanding && (
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="lux-cta group !min-h-[44px] !px-3.5 !py-1.5 !text-xs sm:!min-h-[34px] sm:!text-sm"
            >
              <span>Mulai Skrining</span>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
