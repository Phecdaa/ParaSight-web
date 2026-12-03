import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const SPRING_SMOOTH = { type: 'spring', stiffness: 420, damping: 32 };
const EASE_OUT = [0.16, 1, 0.3, 1];

export default function SessionQueue({ items, activeId, onSelect, className = '' }) {
  return (
    <div className={`px-5 pb-6 pt-3 sm:px-6 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-mono text-[11px] font-medium text-[#9096A0]">
          Riwayat sesi
        </h2>
        <span className="tabular-metric rounded-full border border-white/12 px-2 py-0.5 font-mono text-[11px] text-[#9096A0]">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.1] px-3.5 py-4 text-center">
          <p className="text-xs text-[#9096A0]">Belum ada analisis.</p>
        </div>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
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
                        layoutId="darkroom-session-active"
                        transition={SPRING_SMOOTH}
                        className="graphite-slot-active absolute inset-0 rounded-xl"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="graphite-slot absolute inset-0 rounded-xl"
                      />
                    )}

                    <div
                      className={`relative z-10 h-9 w-9 shrink-0 overflow-hidden ${
                        isSmear
                          ? 'rounded-lg border border-white/15 bg-[#050607]'
                          : 'rounded-full border border-white/15 bg-[#050607] p-0.5'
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
                      <p className="truncate text-xs font-semibold text-[#FAFAF8]">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#9096A0]">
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
                          ? 'border-[#FB7185]/35 bg-[#E11D48]/15 text-[#FDA4AF]'
                          : 'border-[#34D399]/35 bg-[#10B981]/15 text-[#6EE7B7]'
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
