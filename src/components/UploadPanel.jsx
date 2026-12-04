import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Clock,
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
    <div className={`space-y-6 px-5 pb-5 pt-5 sm:px-6 sm:pt-6 ${className}`}>
      {/* Specimen Reference Cassette */}
      <div>
        <h2 className="mb-3 font-mono text-[11px] font-medium text-[#6E7178]">
          Spesimen referensi
        </h2>

        <div className="space-y-2">
          {samples.map((sample) => {
            const isSelected = !stagedFile && selectedSample?.id === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                aria-pressed={isSelected}
                className="group relative flex min-h-[56px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left"
              >
                {isSelected ? (
                  <motion.span
                    layoutId="gallery-sample-active"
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
                  className={`relative z-10 h-10 w-10 shrink-0 overflow-hidden ${
                    mode === 'single'
                      ? 'rounded-full border border-black/[0.09] bg-[#0B0C0E] p-1'
                      : 'rounded-lg border border-black/[0.09] bg-white'
                  }`}
                >
                  <img
                    src={sample.url}
                    alt=""
                    aria-hidden="true"
                    className={`h-full w-full ${mode === 'single' ? 'object-contain' : 'object-cover'}`}
                  />
                </div>

                <div className="relative z-10 min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-[#0B0C0E]">
                    {sample.label}
                  </p>
                  <p className="truncate text-xs text-[#6E7178]">{sample.meta}</p>
                </div>

                <span
                  aria-hidden="true"
                  className={`relative z-10 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#0B0C0E] text-white'
                      : 'border border-black/[0.15] text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optical Slide Dropzone */}
      <div>
        <h2 className="mb-3 font-mono text-[11px] font-medium text-[#6E7178]">
          Unggah citra
        </h2>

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
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="rounded-xl border border-[#0B0C0E] bg-white p-3 shadow-[0_8px_20px_-12px_rgba(11,12,14,0.25)]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-11 w-11 shrink-0 overflow-hidden ${
                      mode === 'single'
                        ? 'rounded-full border border-black/[0.09] bg-[#0B0C0E] p-1'
                        : 'rounded-lg border border-black/[0.09] bg-white'
                    }`}
                  >
                    <img
                      src={stagedPreviewUrl}
                      alt="Pratinjau citra yang diunggah"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-[#0B0C0E]">
                      {stagedFile.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="tabular-metric font-mono text-[11px] text-[#6E7178]">
                        {formatFileSize(stagedFile.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="cursor-pointer text-xs font-medium text-[#0B0C0E] underline decoration-black/25 underline-offset-2 hover:decoration-[#0B0C0E]"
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
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/[0.09] bg-[#F5F5F2] text-[#6E7178] transition-colors duration-150 hover:border-black/[0.2] hover:text-[#0B0C0E]"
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
                transition={{ duration: 0.18, ease: EASE_OUT }}
                onClick={() => inputRef.current?.click()}
                className={`group flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-4 text-left transition-colors duration-150 ${
                  drag
                    ? 'border border-solid border-[#0B0C0E] bg-[#F7F7F4]'
                    : 'border border-dashed border-black/[0.16] bg-white hover:border-black/[0.32]'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.09] bg-[#F5F5F2] text-[#0B0C0E]">
                  <ImagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-[#0B0C0E]">
                    {drag ? 'Lepaskan citra di sini' : 'Pilih atau seret citra'}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] text-[#6E7178]">
                    PNG · JPG · WEBP · 5 MB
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

        {/* Ink Primary CTA */}
        <button
          type="button"
          className="btn-ink mt-4 w-full"
          disabled={loading || (!stagedFile && !selectedSample)}
          onClick={onAnalyze}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              <span>{mode === 'smear' ? 'Mendeteksi sel…' : 'Menganalisis…'}</span>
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
            className="mt-3 flex items-center gap-2 rounded-xl border border-amber-600/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-800"
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-amber-700" strokeWidth={1.85} aria-hidden="true" />
            <span className="tabular-metric font-mono">
              Server bangun… {elapsedSeconds} dtk
            </span>
          </div>
        )}

        {/* Error Alert with 1-Click Retry */}
        {error && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[#B3245F]/25 bg-[#B3245F]/[0.08] px-3.5 py-2.5 text-xs leading-relaxed text-[#9E1F53]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B3245F]"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {canRetry && !loading && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-2.5 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#B3245F]/30 bg-white px-3 py-1 text-xs font-medium text-[#9E1F53] transition-colors duration-150 hover:border-[#B3245F]"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Coba Analisis Lagi</span>
              </button>
            )}
          </div>
        )}

        {/* Sleeping Server Notice */}
        {sleeping && !loading && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-600/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-800">
            <div className="flex min-w-0 items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-amber-700" strokeWidth={1.85} aria-hidden="true" />
              <span>Server tidur</span>
            </div>
            {onWakeServer && (
              <button
                type="button"
                onClick={onWakeServer}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-amber-600/30 bg-white px-2.5 py-1 text-xs font-medium text-amber-800 hover:border-amber-700"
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
