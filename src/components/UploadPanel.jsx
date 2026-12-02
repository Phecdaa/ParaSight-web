import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Clock,
  FlaskConical,
  ImagePlus,
  Loader2,
  Play,
  RefreshCw,
  X,
} from 'lucide-react';

const SPRING_SMOOTH = { type: 'spring', stiffness: 420, damping: 32 };
const EASE_OUT = [0.16, 1, 0.3, 1];

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadPanel({
  mode,
  samples,
  selectedSample,
  stagedFile,
  stagedPreviewUrl,
  onStageFile,
  onClearStaged,
  onSelectSample,
  onAnalyze,
  onRetry,
  canRetry,
  loading,
  elapsedSeconds,
  error,
  sleeping,
  onWakeServer,
  className = '',
}) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  return (
    <div className={`space-y-6 px-5 pb-4 pt-5 sm:px-6 sm:pt-6 ${className}`}>
      {/* Specimen Reference Cassette */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#516670]">
            <FlaskConical className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
            <span>Spesimen Referensi</span>
          </h2>
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-[#516670] ring-1 ring-[#DCE5EA]">
            {mode === 'smear' ? 'Apusan tipis' : 'Sel tunggal'}
          </span>
        </div>

        <div className="space-y-2">
          {samples.map((sample) => {
            const isSelected = !stagedFile && selectedSample?.id === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                aria-pressed={isSelected}
                className="group relative flex min-h-[56px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-transform duration-200"
              >
                {isSelected ? (
                  <motion.span
                    layoutId="atelier-sample-active"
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
                  className={`relative z-10 h-10 w-10 shrink-0 overflow-hidden transition-transform duration-200 group-hover:translate-x-0.5 ${
                    mode === 'single'
                      ? 'thumb-aperture rounded-full bg-[#0F1D22] p-1'
                      : 'rounded-lg border border-[#DCE5EA] bg-white shadow-sm'
                  }`}
                >
                  <img
                    src={sample.url}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="relative z-10 min-w-0 flex-1 transition-transform duration-200 group-hover:translate-x-0.5">
                  <p className="truncate text-[13px] font-semibold text-[#0F1D22]">{sample.label}</p>
                  <p className="truncate text-xs text-[#546A73]">{sample.meta}</p>
                </div>

                <span
                  aria-hidden="true"
                  className={`relative z-10 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#0E7490] text-white shadow-sm'
                      : 'border border-[#CEDBE1] bg-white/70 text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Luxury Optical Upload Dock */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#516670]">
            Citra Mikroskop
          </h2>
          <span className="tabular-metric text-[11px] font-medium text-[#607680]">Maks. 5 MB</span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            onStageFile(e.dataTransfer.files?.[0]);
          }}
          className="relative"
        >
          <AnimatePresence mode="wait" initial={false}>
            {stagedFile && stagedPreviewUrl ? (
              <motion.div
                key="staged-slide"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="tactile-card-active rounded-xl p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-12 w-12 shrink-0 overflow-hidden ${
                      mode === 'single'
                        ? 'thumb-aperture rounded-full bg-[#0F1D22] p-1'
                        : 'rounded-lg border border-[#DCE5EA] bg-[#F7FAFB] shadow-sm'
                    }`}
                  >
                    <img
                      src={stagedPreviewUrl}
                      alt="Pratinjau citra yang diunggah"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-[#0F1D22]">
                      {stagedFile.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="tabular-metric rounded bg-[#EFF4F7] px-1.5 py-0.5 text-[11px] font-medium text-[#4A606A]">
                        {formatFileSize(stagedFile.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="cursor-pointer text-xs font-semibold text-[#0E7490] transition-colors hover:text-[#084D61]"
                      >
                        Ganti
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClearStaged}
                    aria-label="Hapus citra yang dipilih"
                    title="Hapus citra"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E2EAEF] bg-[#F7FAFB] text-[#546A73] transition-colors duration-150 hover:border-[#C5D4DC] hover:bg-[#EBF2F5] hover:text-[#0F1D22]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.button
                key="empty-dock"
                type="button"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                onClick={() => inputRef.current?.click()}
                className={`group flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-4 text-left transition-all duration-200 ${
                  drag ? 'upload-dock-drag' : 'upload-dock'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D7E4EA] bg-white text-[#0E7490] shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5">
                  <ImagePlus className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-[#0F1D22]">
                    {drag ? 'Lepaskan citra di sini' : 'Unggah citra spesimen'}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#546A73]">
                    Seret berkas atau klik · PNG, JPG, WEBP
                  </span>
                </span>
              </motion.button>
            )}
          </AnimatePresence>

          <input
            ref={inputRef}
            type="file"
            hidden
            accept=".png,.jpg,.jpeg,.webp"
            onChange={(e) => {
              onStageFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        {/* Satin Primary CTA */}
        <button
          type="button"
          className="btn-clinical mt-4 w-full"
          disabled={loading || (!stagedFile && !selectedSample)}
          onClick={onAnalyze}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              <span>
                {mode === 'smear' ? 'Mensegmentasi apusan…' : 'Menganalisis spesimen…'}
              </span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {mode === 'smear' ? 'Analisis Apusan Multi-Sel' : 'Analisis Sel Tunggal'}
              </span>
            </>
          )}
        </button>

        {/* Cold-start >5s notice */}
        {loading && elapsedSeconds >= 5 && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2.5 text-xs leading-relaxed text-[#92400E]"
          >
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" strokeWidth={1.85} aria-hidden="true" />
            <span className="tabular-metric">
              Membangunkan server cloud (±30–60 dtk)…{' '}
              <strong className="font-semibold">{elapsedSeconds} dtk</strong>
            </span>
          </div>
        )}

        {/* Error Alert with 1-Click Retry */}
        {error && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#BE123C]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {canRetry && !loading && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-2.5 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#FECDD3] bg-white px-3 py-1 text-xs font-semibold text-[#BE123C] shadow-sm transition-colors duration-150 hover:bg-[#FFF5F6]"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Coba Analisis Lagi</span>
              </button>
            )}
          </div>
        )}

        {/* Sleeping Server Notice */}
        {sleeping && !loading && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]">
            <div className="flex min-w-0 items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#B45309]" strokeWidth={1.85} aria-hidden="true" />
              <span>Server cloud sedang tidur</span>
            </div>
            {onWakeServer && (
              <button
                type="button"
                onClick={onWakeServer}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1 text-xs font-semibold text-[#92400E] shadow-sm hover:bg-[#FEF3C7]"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                <span>Bangunkan</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
