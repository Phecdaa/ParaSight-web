import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, History } from 'lucide-react';

const SPRING_SMOOTH = { type: 'spring', stiffness: 420, damping: 32 };
const EASE_OUT = [0.16, 1, 0.3, 1];

export default function SessionQueue({ items, activeId, onSelect, className = '' }) {
  return (
    <div className={`px-5 pb-6 pt-3 sm:px-6 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#516670]">
          <History className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
          <span>Riwayat Sesi</span>
        </h2>
        <span className="tabular-metric rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-[#4A606A] ring-1 ring-[#DCE5EA]">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D3DFE5] bg-white/45 px-3.5 py-4 text-center">
          <p className="text-xs text-[#607680]">
            Hasil analisis sesi ini akan tersusun di sini.
          </p>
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
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className="group relative flex min-h-[54px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left"
                  >
                    {active ? (
                      <motion.span
                        layoutId="atelier-session-active"
                        transition={SPRING_SMOOTH}
                        className="tactile-card-active absolute inset-0 rounded-xl"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="tactile-card absolute inset-0 rounded-xl transition-[background-color,border-color,box-shadow] duration-200 group-hover:border-[#BDD0D9] group-hover:bg-white/95"
                      />
                    )}

                    <div
                      className={`relative z-10 h-9 w-9 shrink-0 overflow-hidden transition-transform duration-200 group-hover:translate-x-0.5 ${
                        isSmear
                          ? 'rounded-lg border border-[#DCE5EA] bg-white shadow-sm'
                          : 'thumb-aperture rounded-full bg-[#0F1D22] p-0.5'
                      }`}
                    >
                      <img
                        src={item.previewUrl}
                        alt=""
                        aria-hidden="true"
                        className={`h-full w-full ${isSmear ? 'object-cover' : 'object-contain'}`}
                      />
                    </div>

                    <div className="relative z-10 min-w-0 flex-1 transition-transform duration-200 group-hover:translate-x-0.5">
                      <p className="truncate text-xs font-semibold text-[#0F1D22]">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#5B727C]">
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
                      className={`relative z-10 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-metric ring-1 ${
                        isInfected
                          ? 'bg-[#FFF1F2] text-[#BE123C] ring-[#FECDD3]'
                          : 'bg-[#ECFDF5] text-[#047857] ring-[#A7F3D0]'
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
