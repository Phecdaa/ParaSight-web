import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const SPRING_SMOOTH = { type: 'spring', stiffness: 460, damping: 34 };
const EASE_OUT = [0.23, 1, 0.32, 1];

export default function SessionQueue({ items, activeId, onSelect, className = '' }) {
  return (
    <div className={`px-4 pb-6 pt-4 sm:px-5 ${className}`}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white/45">
          Riwayat Sesi
        </h2>
        <span className="tabular-metric border border-white/[0.1] bg-[#121418] px-1.5 py-0.5 font-mono text-[10px] text-white/60">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="border border-dashed border-white/[0.1] bg-[#0E1014]/60 px-3.5 py-4 text-center">
          <p className="font-mono text-[11px] text-white/35">Belum ada hasil pindai.</p>
        </div>
      ) : (
        <ul data-lenis-prevent className="lab-scroll max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const isSmear = item.result.mode === 'smear';
              const isInfected = isSmear
                ? item.result.parasitized_count > 0
                : item.result.prediction === 'Parasitized';
              const active = item.id === activeId;
              const summary = isSmear
                ? `${item.result.parasitized_count}/${item.result.total_cells} · ${Number(
                    item.result.parasitemia_rate
                  ).toFixed(0)}%`
                : `${Number(item.result.confidence).toFixed(1)}%`;

              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className="group relative flex min-h-[52px] w-full cursor-pointer items-center gap-3 px-2.5 py-2 text-left transition-transform duration-150 active:scale-[0.985]"
                  >
                    {active ? (
                      <motion.span
                        layoutId="lab-session-active"
                        transition={SPRING_SMOOTH}
                        className="absolute inset-0 border border-white/35 bg-[#15181E]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 border border-white/[0.08] bg-[#0E1014] transition-colors duration-150 group-hover:border-white/[0.2]"
                      />
                    )}

                    <div
                      className={`relative z-10 h-9 w-9 shrink-0 overflow-hidden ${
                        isSmear
                          ? 'border border-white/[0.12] bg-[#050608]'
                          : 'rounded-full border border-white/[0.12] bg-[#050608] p-0.5'
                      }`}
                    >
                      <img
                        src={item.previewUrl}
                        alt=""
                        width={36}
                        height={36}
                        aria-hidden="true"
                        className={`h-full w-full ${isSmear ? 'object-cover' : 'object-contain'}`}
                      />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-porcelain">{item.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-white/45">
                        {isSmear ? 'Multi-Sel' : 'Sel Tunggal'} ·{' '}
                        <span className="tabular-metric">
                          {item.time.toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </p>
                    </div>

                    <span
                      className={`relative z-10 inline-flex shrink-0 items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-medium tabular-metric ${
                        isInfected
                          ? 'border-[#E3407B]/35 bg-[#B3245F]/20 text-[#FF8BB4]'
                          : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {isInfected ? (
                        <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>{summary}</span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
