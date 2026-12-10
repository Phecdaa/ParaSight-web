import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Clock,
  ImagePlus,
  Loader2,
  Play,
  RefreshCw,
  Shuffle,
  X,
} from 'lucide-react';

const EASE_OUT = [0.23, 1, 0.32, 1];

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

  const handleRandomSample = () => {
    if (!samples?.length) return;
    if (samples.length === 1) {
      onSelectSample(samples[0]);
      return;
    }
    const others = samples.filter((s) => s.id !== selectedSample?.id);
    const pool = others.length > 0 ? others : samples;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelectSample(picked);
  };

  return (
    <div className={`space-y-5 px-4 pb-5 pt-5 sm:px-5 ${className}`}>
      {/* Optical Slide Dropzone */}
      <div>
        <h2 className="mb-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white/50">
          Citra Spesimen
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
                className="rounded-2xl border border-white/25 bg-[#14171D] p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-11 w-11 shrink-0 overflow-hidden ${
                      mode === 'single'
                        ? 'rounded-full border border-white/[0.14] bg-[#050608] p-1'
                        : 'rounded-lg border border-white/[0.14] bg-[#050608]'
                    }`}
                  >
                    <img
                      src={stagedPreviewUrl}
                      alt="Pratinjau citra yang diunggah"
                      width={44}
                      height={44}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-porcelain">
                      {stagedFile.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2.5">
                      <span className="tabular-metric font-mono text-[11px] text-white/50">
                        {formatFileSize(stagedFile.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="cursor-pointer text-xs font-medium text-porcelain underline decoration-white/30 underline-offset-2 hover:decoration-white"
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
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-[#0B0C0E] text-white/60 transition-[border-color,color,transform] duration-150 hover:border-white/[0.28] hover:text-white active:scale-[0.95]"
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
                className={`group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl px-4 py-4 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.98] ${
                  drag
                    ? 'border border-solid border-porcelain bg-[#181B22]'
                    : 'border border-dashed border-white/[0.16] bg-[#111318] hover:border-white/[0.32]'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-[#090A0C] text-porcelain">
                  <ImagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-porcelain">
                    {drag ? 'Lepaskan citra di sini' : 'Unggah atau seret citra'}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-white/45">
                    PNG · JPG · WEBP · maks. 5 MB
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

        {/* Single Clean Random Sample Trigger (replaces cluttered Specimen Cassette) */}
        <button
          type="button"
          onClick={handleRandomSample}
          className="mt-2.5 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-[#121418] px-4 text-xs font-medium text-white/80 transition-[border-color,background-color,color,transform] duration-150 hover:border-white/[0.26] hover:bg-[#171A20] hover:text-white active:scale-[0.97]"
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <span>
            {mode === 'smear' ? 'Random Blood Smear Sample' : 'Random Single-Cell Sample'}
          </span>
        </button>

        {/* Primary Scan Trigger */}
        <button
          type="button"
          className="mt-3.5 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-porcelain px-5 text-sm font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={loading || (!stagedFile && !selectedSample)}
          onClick={onAnalyze}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              <span>{mode === 'smear' ? 'Memetakan sel…' : 'Menganalisis…'}</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
              <span>{mode === 'smear' ? 'Pindai Apusan' : 'Pindai Sel'}</span>
            </>
          )}
        </button>

        {/* Cold-start >5s notice */}
        {loading && elapsedSeconds >= 5 && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" strokeWidth={1.85} aria-hidden="true" />
            <span className="tabular-metric font-mono text-[11px]">
              Menghubungkan mesin… {elapsedSeconds}s
            </span>
          </div>
        )}

        {/* Error Alert with 1-Click Retry */}
        {error && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[#E3407B]/35 bg-[#B3245F]/15 px-3.5 py-2.5 text-xs leading-relaxed text-[#FFB3CE]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#E3407B]"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {canRetry && !loading && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-2.5 inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E3407B]/40 bg-[#0B0C0E] px-3.5 py-1 text-xs font-medium text-porcelain transition-[border-color,transform] duration-150 hover:border-white/50 active:scale-[0.97]"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                <span>Ulangi Pindai</span>
              </button>
            )}
          </div>
        )}

        {/* Standby Engine Notice */}
        {sleeping && !loading && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            <div className="flex min-w-0 items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" strokeWidth={1.85} aria-hidden="true" />
              <span className="font-mono text-[11px]">Mesin siaga</span>
            </div>
            {onWakeServer && (
              <button
                type="button"
                onClick={onWakeServer}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-amber-400/35 bg-[#0B0C0E] px-3 py-1 text-xs font-medium text-amber-200 transition-transform duration-150 hover:border-amber-300 active:scale-[0.97]"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                <span>Hubungkan</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
