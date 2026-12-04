import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const SPRING_SMOOTH = { type: 'spring', stiffness: 420, damping: 32 };
const EASE_OUT = [0.16, 1, 0.3, 1];

export default function SessionQueue({ items, activeId, onSelect, className = '' }) {
  return (
    <div className={`px-5 pb-6 pt-3 sm:px-6 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-mono text-[11px] font-medium text-[#6E7178]">
          Riwayat sesi
        </h2>
        <span className="tabular-metric rounded-full border border-black/[0.09] bg-white px-2 py-0.5 font-mono text-[11px] text-[#6E7178]">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-black/[0.12] bg-white/50 px-3.5 py-4 text-center">
          <p className="text-xs text-[#6E7178]">Belum ada analisis.</p>
        </div>
      ) : (
        <ul data-lenis-prevent className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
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
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className="group relative flex min-h-[54px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left"
                  >
                    {active ? (
                      <motion.span
                        layoutId="gallery-session-active"
                        transition={SPRING_SMOOTH}
                        className="absolute inset-0 rounded-xl border border-[#0B0C0E] bg-white shadow-[0_8px_20px_-12px_rgba(11,12,14,0.25)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl border border-black/[0.08] bg-white transition-colors duration-150 group-hover:border-black/[0.18]"
                      />
                    )}

                    <div
                      className={`relative z-10 h-9 w-9 shrink-0 overflow-hidden ${
                        isSmear
                          ? 'rounded-lg border border-black/[0.09] bg-white'
                          : 'rounded-full border border-black/[0.09] bg-[#0B0C0E] p-0.5'
                      }`}
                    >
                      <img
                        src={item.previewUrl}
                        alt=""
                        aria-hidden="true"
                        className={`h-full w-full ${isSmear ? 'object-cover' : 'object-contain'}`}
                      />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#0B0C0E]">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#6E7178]">
                        {isSmear ? 'Multi-Sel' : 'Sel Tunggal'} ·{' '}
                        <span className="tabular-metric font-mono">
                          {item.time.toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </p>
                    </div>

                    <span
                      className={`relative z-10 inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-metric ${
                        isInfected
                          ? 'border-[#B3245F]/25 bg-[#B3245F]/[0.08] text-[#9E1F53]'
                          : 'border-[#0F8A5F]/25 bg-[#0F8A5F]/[0.08] text-[#0B7350]'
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
