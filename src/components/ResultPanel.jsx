import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toDataUrl } from '../services/api.js';
import { downloadAnnotatedSmear } from '../utils/export.js';
import SmearMapViewer, { computeSharpFitWidth } from './SmearMapViewer.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';

const ZOOM_STEPS = [1, 1.5, 2, 3];
const PREVIEW_BASE_PX = 264;
const EASE_OUT_EXPO = [0.23, 1, 0.32, 1];

export default function ResultPanel({
  mode,
  item,
  stagePreview,
  loading,
  elapsedSeconds,
  selectedCellIndex,
  onSelectCell,
  onDropFile,
}) {
  const defaultZoom = mode === 'single' ? 1.5 : 1;
  const [zoom, setZoom] = useState(defaultZoom);
  const [stageDrag, setStageDrag] = useState(false);
  const [naturalSize, setNaturalSize] = useState(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    setZoom(mode === 'single' ? 1.5 : 1);
    setNaturalSize(null);
  }, [item?.id, stagePreview?.src, mode]);

  const zoomIdx = ZOOM_STEPS.indexOf(zoom);
  const canZoomOut = zoomIdx > 0;
  const canZoomIn = zoomIdx < ZOOM_STEPS.length - 1;

  // Instrument keyboard shortcuts (+ / - / 0) on pre-analysis optical stage
  useEffect(() => {
    if (item) return undefined;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey) {
        return;
      }
      if (e.key === '+' || e.key === '=') {
        setZoom((prev) => {
          const i = ZOOM_STEPS.indexOf(prev);
          return i < ZOOM_STEPS.length - 1 ? ZOOM_STEPS[i + 1] : prev;
        });
      } else if (e.key === '-') {
        setZoom((prev) => {
          const i = ZOOM_STEPS.indexOf(prev);
          return i > 0 ? ZOOM_STEPS[i - 1] : prev;
        });
      } else if (e.key === '0') {
        setZoom(mode === 'single' ? 1.5 : 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, mode]);

  // Pre-Analysis Obsidian Darkroom Optical Stage
  if (!item) {
    const previewSize = Math.round(PREVIEW_BASE_PX * zoom);

    return (
      <div
        className="flex flex-1 flex-col bg-[#07080A] text-porcelain"
        onDragOver={(e) => {
          e.preventDefault();
          setStageDrag(true);
        }}
        onDragLeave={() => setStageDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setStageDrag(false);
          onDropFile?.(e.dataTransfer.files?.[0]);
        }}
      >
        {/* Clean Minimal Stage Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0C0E] px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E3407B]" aria-hidden="true" />
            <p className="truncate text-sm font-medium text-porcelain">
              {stagePreview ? stagePreview.name : 'Panggung Optik'}
            </p>
          </div>

          <div className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#121418] p-0.5">
            <button
              type="button"
              disabled={!canZoomOut}
              onClick={() => canZoomOut && setZoom(ZOOM_STEPS[zoomIdx - 1])}
              aria-label="Perkecil pratinjau spesimen"
              title="Perkecil (-)"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/60 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.08] hover:text-white active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-25 sm:h-7 sm:w-7"
            >
              <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            <span className="tabular-metric min-w-[3rem] text-center font-mono text-[11px] font-medium text-porcelain">
              {zoom}×
            </span>
            <button
              type="button"
              disabled={!canZoomIn}
              onClick={() => canZoomIn && setZoom(ZOOM_STEPS[zoomIdx + 1])}
              aria-label="Perbesar pratinjau spesimen"
              title="Perbesar (+)"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/60 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.08] hover:text-white active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-25 sm:h-7 sm:w-7"
            >
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            {zoom !== defaultZoom && (
              <button
                type="button"
                onClick={() => setZoom(defaultZoom)}
                aria-label="Atur ulang zoom"
                title="Reset zoom (0)"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/60 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.08] hover:text-white active:scale-[0.95] sm:h-7 sm:w-7"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Central Darkroom Optical Viewport (Calm, Distraction-Free) */}
        <div
          className={`darkroom-stage relative flex min-h-[340px] flex-1 overflow-hidden transition-colors duration-150 sm:min-h-[460px] ${
            stageDrag ? 'ring-1 ring-inset ring-porcelain' : ''
          }`}
        >
          <div aria-hidden="true" className="darkroom-vignette pointer-events-none absolute inset-0 z-10" />

          {stageDrag && (
            <div className="pointer-events-none absolute inset-4 z-20 flex flex-col items-center justify-center rounded-2xl border border-dashed border-porcelain bg-[#07080A]/92 text-center">
              <Upload className="h-7 w-7 text-porcelain" strokeWidth={1.75} aria-hidden="true" />
              <p className="mt-2.5 font-display text-lg font-medium text-porcelain">
                Lepaskan citra pada lensa
              </p>
              <p className="mt-1 font-mono text-[11px] text-white/50">
                PNG · JPG · WEBP · maks. 5 MB
              </p>
            </div>
          )}

          {/* Scrollable Specimen Plane (m-auto prevents top/left clipping at 2x-3x zoom) */}
          <div className="lab-scroll relative z-[5] flex h-full w-full overflow-auto p-6 sm:p-10">
            {stagePreview && (
              <div className="m-auto flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${mode}-${stagePreview.src}`}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="relative flex items-center justify-center"
                >
                  {mode === 'smear' ? (
                    <div
                      className="relative overflow-hidden border border-white/[0.14] bg-[#0B0C0E] p-1.5 shadow-[0_32px_72px_-20px_rgba(0,0,0,0.85)]"
                      style={{
                        width: `${Math.round(
                          (naturalSize
                            ? computeSharpFitWidth(naturalSize.w, naturalSize.h, 620, 380)
                            : 520) * zoom
                        )}px`,
                        maxWidth: zoom === 1 ? '100%' : 'none',
                      }}
                    >
                      <img
                        src={stagePreview.src}
                        alt={`Pratinjau spesimen ${stagePreview.name}`}
                        width={naturalSize?.w || 507}
                        height={naturalSize?.h || 397}
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth && img.naturalHeight) {
                            setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
                          }
                        }}
                        className="block h-auto w-full object-contain"
                      />
                      {loading && (
                        <div
                          aria-hidden="true"
                          className="optical-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#E3407B]/45 to-transparent"
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      className="darkroom-specimen-disc relative shrink-0 overflow-hidden"
                      style={{
                        width: `${previewSize}px`,
                        height: `${previewSize}px`,
                      }}
                    >
                      <img
                        src={stagePreview.src}
                        alt={`Pratinjau spesimen ${stagePreview.name}`}
                        width={previewSize}
                        height={previewSize}
                        className="aperture-mask h-full w-full object-contain p-5"
                      />
                      {loading && (
                        <div
                          aria-hidden="true"
                          className="optical-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#E3407B]/50 to-transparent"
                        />
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {loading && (
                <div className="mt-6 inline-flex items-center gap-2.5 border border-white/[0.14] bg-[#0B0C0E]/95 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-porcelain">
                  <Loader2
                    className="h-3.5 w-3.5 shrink-0 animate-spin text-[#E3407B]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="tabular-metric">
                    {elapsedSeconds >= 5
                      ? `Menghubungkan mesin… ${elapsedSeconds}s`
                      : mode === 'smear'
                        ? 'Memetakan sel…'
                        : 'Menganalisis…'}
                  </span>
                </div>
              )}
              </div>
            )}
          </div>
        </div>

        {/* Quiet Bottom Metadata Strip */}
        <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#0B0C0E] px-4 py-2 font-mono text-[11px] text-white/50 sm:px-6">
          <span className="truncate">{stagePreview?.meta || 'Siap memindai'}</span>
          <span className="tabular-metric shrink-0 text-white/70">Zoom {zoom}×</span>
        </div>
      </div>
    );
  }

  const isSmear = item.result?.mode === 'smear';

  if (isSmear) {
    const {
      total_cells = 0,
      parasitized_count = 0,
      uninfected_count = 0,
      parasitemia_rate = 0,
      annotated_image_base64,
      image_width = 1,
      image_height = 1,
      cells = [],
      message,
    } = item.result;

    const hasParasite = parasitized_count > 0;
    const annotatedUrl = toDataUrl(annotated_image_base64, 'image/jpeg');

    return (
      <motion.div
        key={item.id}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
        className="bg-[#090A0C] text-porcelain"
      >
        {/* Verdict Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0B0C0E] px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
              Apusan Multi-Sel · {item.name}
            </p>
            <h2 className="mt-1 font-condensed text-3xl font-bold uppercase tracking-[-0.01em] text-porcelain sm:text-4xl">
              {total_cells === 0
                ? 'Tidak ada sel terdeteksi'
                : hasParasite
                  ? `Terdeteksi ${parasitized_count} sel terinfeksi`
                  : 'Tidak ditemukan parasit'}
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-2 border px-3.5 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.08em] tabular-metric ${
              total_cells === 0
                ? 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                : hasParasite
                  ? 'border-[#E3407B]/40 bg-[#B3245F]/20 text-[#FF8BB4]'
                  : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {total_cells === 0 ? (
              <Info className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : hasParasite ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
            <span>
              {total_cells === 0 ? (
                '0 Sel Terdeteksi'
              ) : (
                <>
                  Parasitemia{' '}
                  <AnimatedNumber value={parasitemia_rate} decimals={1} suffix="%" duration={0.34} />
                </>
              )}
            </span>
          </span>
        </div>

        {/* Hairline Metric Strip */}
        <dl className="grid grid-cols-2 divide-y divide-white/[0.08] border-b border-white/[0.08] bg-[#0B0C0E] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <MetricReadout
            label="Total Sel"
            value={<AnimatedNumber value={total_cells} duration={0.32} />}
          />
          <MetricReadout
            label="Parasitized"
            value={<AnimatedNumber value={parasitized_count} duration={0.34} />}
            tone={parasitized_count > 0 ? 'text-[#FF6B9D]' : 'text-porcelain'}
          />
          <MetricReadout
            label="Uninfected"
            value={<AnimatedNumber value={uninfected_count} duration={0.34} />}
            tone="text-emerald-400"
          />
          <MetricReadout
            label="Parasitemia"
            value={<AnimatedNumber value={parasitemia_rate} decimals={1} suffix="%" duration={0.36} />}
            tone={hasParasite ? 'text-[#FF6B9D]' : 'text-porcelain'}
          />
        </dl>

        {message && (
          <div className="flex items-start gap-2 border-b border-white/[0.08] bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 sm:px-6">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" strokeWidth={1.85} aria-hidden="true" />
            <span>{message}</span>
          </div>
        )}

        {/* Annotated Smear Map */}
        {annotatedUrl && (
          <SmearMapViewer
            item={item}
            annotatedUrl={annotatedUrl}
            imageWidth={image_width}
            imageHeight={image_height}
            cells={cells}
            selectedCellIndex={selectedCellIndex}
            onSelectCell={onSelectCell}
            onDownload={() => downloadAnnotatedSmear(item)}
          />
        )}
      </motion.div>
    );
  }

  // Single-Cell Result Readout
  const { prediction, confidence, raw_sigmoid, threshold = 0.5 } = item.result;
  const isInfected = prediction === 'Parasitized';
  const markerPct = Math.min(100, Math.max(0, Number(raw_sigmoid) * 100));
  const thresholdPct = Math.min(100, Math.max(0, Number(threshold) * 100));

  return (
    <motion.div
      key={item.id}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      className="bg-[#090A0C] text-porcelain"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0B0C0E] px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
            Sel Tunggal · {item.name}
          </p>
          <h2 className="mt-1 font-condensed text-3xl font-bold uppercase tracking-[-0.01em] text-porcelain sm:text-4xl">
            {isInfected ? 'Terdeteksi Parasit Malaria' : 'Tidak Terinfeksi Parasit'}
          </h2>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-2 border px-3.5 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.08em] ${
            isInfected
              ? 'border-[#E3407B]/40 bg-[#B3245F]/20 text-[#FF8BB4]'
              : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {isInfected ? (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          )}
          <span>{prediction}</span>
        </span>
      </div>

      {/* Hairline Metric Strip + Calibrated Sigmoid Axis */}
      <div className="grid grid-cols-1 divide-y divide-white/[0.08] border-b border-white/[0.08] bg-[#0B0C0E] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:divide-x xl:divide-y-0">
        <dl className="grid grid-cols-3 divide-x divide-white/[0.08]">
          <MetricReadout
            label="Keyakinan"
            value={<AnimatedNumber value={confidence} decimals={1} suffix="%" duration={0.34} />}
            tone={isInfected ? 'text-[#FF6B9D]' : 'text-emerald-400'}
          />
          <MetricReadout
            label="Raw Sigmoid"
            value={<AnimatedNumber value={raw_sigmoid} decimals={3} duration={0.34} />}
          />
          <MetricReadout label="Ambang" value={Number(threshold).toFixed(2)} />
        </dl>

        <div className="flex flex-col justify-center px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
              Sumbu Keputusan Sigmoid
            </span>
            <span className="tabular-metric font-mono text-xs text-white/75">
              {Number(raw_sigmoid).toFixed(3)} {raw_sigmoid < threshold ? '<' : '≥'}{' '}
              {Number(threshold).toFixed(2)}
            </span>
          </div>

          <div className="relative mt-3 h-2 w-full bg-white/[0.08]">
            <div
              className="absolute inset-y-0 left-0 bg-[#E3407B]/45"
              style={{ width: `${thresholdPct}%` }}
            />
            <div
              className="absolute inset-y-0 right-0 bg-emerald-400/35"
              style={{ left: `${thresholdPct}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-1 h-4 w-px bg-porcelain"
              style={{ left: `${thresholdPct}%` }}
              title={`Ambang Batas ${Number(threshold).toFixed(2)}`}
            />
            <motion.div
              aria-hidden="true"
              initial={reduced ? false : { x: `${thresholdPct}%` }}
              animate={{ x: `${markerPct}%` }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 24 }}
              className="pointer-events-none absolute inset-y-0 left-0 w-full"
            >
              <span
                className={`absolute left-0 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 border-2 border-[#0B0C0E] shadow ${
                  isInfected ? 'bg-[#FF6B9D]' : 'bg-emerald-400'
                }`}
              />
            </motion.div>
          </div>

          <div className="tabular-metric mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-white/40">
            <span>0.00 Parasitized</span>
            <span>Ambang {Number(threshold).toFixed(2)}</span>
            <span>1.00 Uninfected</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function MetricReadout({ label, value, tone = 'text-porcelain' }) {
  return (
    <div className="px-4 py-3.5 sm:px-6">
      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">{label}</dt>
      <dd
        className={`tabular-metric mt-1 font-display text-2xl font-light tracking-[-0.04em] sm:text-3xl ${tone}`}
      >
        {value}
      </dd>
    </div>
  );
}
