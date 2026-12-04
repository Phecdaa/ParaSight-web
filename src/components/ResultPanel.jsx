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
const PREVIEW_BASE_PX = 240;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

function StageReticle() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-4 z-10">
      <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-black/[0.18]" />
      <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-black/[0.18]" />
      <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-black/[0.18]" />
      <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-black/[0.18]" />
    </div>
  );
}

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
  const [zoom, setZoom] = useState(1);
  const [stageDrag, setStageDrag] = useState(false);
  const [naturalSize, setNaturalSize] = useState(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    setZoom(1);
    setNaturalSize(null);
  }, [item?.id, stagePreview?.src, mode]);

  const zoomIdx = ZOOM_STEPS.indexOf(zoom);
  const canZoomOut = zoomIdx > 0;
  const canZoomIn = zoomIdx < ZOOM_STEPS.length - 1;

  // Pre-Analysis Light Table Optical Stage
  if (!item) {
    const previewSize = Math.round(PREVIEW_BASE_PX * zoom);

    return (
      <div
        className="flex flex-1 flex-col bg-white"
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] bg-[#FAFAF8] px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[#0B0C0E]">
              {stagePreview ? stagePreview.name : 'Lensa Optik'}
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-black/[0.09] bg-white p-0.5">
            <button
              type="button"
              disabled={!canZoomOut}
              onClick={() => canZoomOut && setZoom(ZOOM_STEPS[zoomIdx - 1])}
              aria-label="Perkecil pratinjau spesimen"
              title="Perkecil"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded text-[#6E7178] transition-colors duration-150 hover:bg-black/[0.03] hover:text-[#0B0C0E] disabled:cursor-not-allowed disabled:opacity-30 sm:h-8 sm:w-8"
            >
              <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            <span className="tabular-metric min-w-[2.75rem] text-center font-mono text-xs font-medium text-[#0B0C0E]">
              {zoom}×
            </span>
            <button
              type="button"
              disabled={!canZoomIn}
              onClick={() => canZoomIn && setZoom(ZOOM_STEPS[zoomIdx + 1])}
              aria-label="Perbesar pratinjau spesimen"
              title="Perbesar"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded text-[#6E7178] transition-colors duration-150 hover:bg-black/[0.03] hover:text-[#0B0C0E] disabled:cursor-not-allowed disabled:opacity-30 sm:h-8 sm:w-8"
            >
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Atur ulang zoom"
                title="Reset zoom"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded text-[#6E7178] transition-colors duration-150 hover:bg-black/[0.03] hover:text-[#0B0C0E] sm:h-8 sm:w-8"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div
          className={`light-table relative flex min-h-[300px] flex-1 flex-col items-center justify-center overflow-auto p-6 transition-colors duration-150 sm:min-h-[440px] sm:p-10 ${
            stageDrag ? 'ring-2 ring-inset ring-[#0B0C0E]' : ''
          }`}
        >
          <StageReticle />

          {stageDrag && (
            <div className="pointer-events-none absolute inset-4 z-20 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#0B0C0E] bg-white/95 text-center">
              <Upload className="h-7 w-7 text-[#0B0C0E]" strokeWidth={1.75} aria-hidden="true" />
              <p className="mt-2 font-display text-lg font-medium tracking-[-0.02em] text-[#0B0C0E]">
                Lepaskan citra pada lensa
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#6E7178]">PNG · JPG · WEBP · 5 MB</p>
            </div>
          )}

          {stagePreview && (
            <div className="flex w-full flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${mode}-${stagePreview.src}`}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.95, filter: 'blur(6px)' }
                  }
                  animate={
                    reduced
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1, filter: 'blur(0px)' }
                  }
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.97, filter: 'blur(3px)' }
                  }
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  className="relative flex items-center justify-center"
                >
                  {mode === 'smear' ? (
                    <div
                      className="print-frame relative overflow-hidden transition-[width] duration-200 ease-out"
                      style={{
                        width: `${Math.round(
                          (naturalSize
                            ? computeSharpFitWidth(naturalSize.w, naturalSize.h, 600, 360)
                            : 520) * zoom
                        )}px`,
                        maxWidth: zoom === 1 ? '100%' : 'none',
                      }}
                    >
                      <img
                        src={stagePreview.src}
                        alt={`Pratinjau spesimen ${stagePreview.name}`}
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth && img.naturalHeight) {
                            setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
                          }
                        }}
                        className="block h-auto w-full rounded-[2px] object-contain"
                      />
                      {loading && (
                        <div
                          aria-hidden="true"
                          className="optical-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-black/15 to-transparent"
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      className="specimen-disc relative shrink-0 overflow-hidden transition-[width,height] duration-200 ease-out"
                      style={{
                        width: `${previewSize}px`,
                        height: `${previewSize}px`,
                      }}
                    >
                      <img
                        src={stagePreview.src}
                        alt={`Pratinjau spesimen ${stagePreview.name}`}
                        className="aperture-mask h-full w-full object-contain p-4"
                      />
                      {loading && (
                        <div
                          aria-hidden="true"
                          className="optical-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#B3245F]/35 to-transparent"
                        />
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {loading && (
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 py-2 text-xs font-medium text-[#0B0C0E] shadow-sm">
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#B3245F]" strokeWidth={2} aria-hidden="true" />
                  <span className="tabular-metric font-mono">
                    {elapsedSeconds >= 5
                      ? `Server bangun… ${elapsedSeconds} dtk`
                      : mode === 'smear'
                        ? 'Mendeteksi sel…'
                        : 'Menganalisis…'}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-black/[0.08] bg-[#FAFAF8] px-4 py-2 font-mono text-[11px] text-[#6E7178] sm:px-6">
          <span>{stagePreview?.meta || 'Siap memindai'}</span>
          <span className="tabular-metric">Zoom {zoom.toFixed(1)}×</span>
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
        className="bg-white"
      >
        {/* Verdict Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.08] px-4 py-5 sm:px-6">
          <div className="min-w-0">
            <p className="truncate font-mono text-xs text-[#6E7178]">
              Apusan Multi-Sel · {item.name}
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#0B0C0E] sm:text-4xl">
              {total_cells === 0
                ? 'Tidak ada sel terdeteksi'
                : hasParasite
                  ? `Terdeteksi ${parasitized_count} sel terinfeksi`
                  : 'Tidak ditemukan parasit'}
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium tabular-metric ${
              total_cells === 0
                ? 'border-amber-600/25 bg-amber-500/10 text-amber-800'
                : hasParasite
                  ? 'border-[#B3245F]/25 bg-[#B3245F]/[0.08] text-[#9E1F53]'
                  : 'border-[#0F8A5F]/25 bg-[#0F8A5F]/[0.08] text-[#0B7350]'
            }`}
          >
            {total_cells === 0 ? (
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" strokeWidth={2} aria-hidden="true" />
            ) : hasParasite ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B3245F]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F8A5F]" strokeWidth={2} aria-hidden="true" />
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
        <dl className="grid grid-cols-2 divide-y divide-black/[0.08] border-b border-black/[0.08] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <MetricReadout
            label="Total Sel"
            value={<AnimatedNumber value={total_cells} duration={0.32} />}
          />
          <MetricReadout
            label="Parasitized"
            value={<AnimatedNumber value={parasitized_count} duration={0.34} />}
            tone={parasitized_count > 0 ? 'text-[#B3245F]' : 'text-[#0B0C0E]'}
          />
          <MetricReadout
            label="Uninfected"
            value={<AnimatedNumber value={uninfected_count} duration={0.34} />}
            tone="text-[#0F8A5F]"
          />
          <MetricReadout
            label="Parasitemia"
            value={<AnimatedNumber value={parasitemia_rate} decimals={1} suffix="%" duration={0.36} />}
            tone={hasParasite ? 'text-[#B3245F]' : 'text-[#0B0C0E]'}
          />
        </dl>

        {message && (
          <div className="flex items-start gap-2 border-b border-black/[0.08] bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 sm:px-6">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" strokeWidth={1.85} aria-hidden="true" />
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
      className="bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.08] px-4 py-5 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-mono text-xs text-[#6E7178]">
            Sel Tunggal · {item.name}
          </p>
          <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#0B0C0E] sm:text-4xl">
            {isInfected ? 'Terdeteksi Parasit Malaria' : 'Tidak Terinfeksi Parasit'}
          </h2>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium ${
            isInfected
              ? 'border-[#B3245F]/25 bg-[#B3245F]/[0.08] text-[#9E1F53]'
              : 'border-[#0F8A5F]/25 bg-[#0F8A5F]/[0.08] text-[#0B7350]'
          }`}
        >
          {isInfected ? (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B3245F]" strokeWidth={2} aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F8A5F]" strokeWidth={2} aria-hidden="true" />
          )}
          <span>{prediction}</span>
        </span>
      </div>

      {/* Hairline Metric Strip + Calibrated Sigmoid Axis */}
      <div className="grid grid-cols-1 divide-y divide-black/[0.08] border-b border-black/[0.08] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:divide-x xl:divide-y-0">
        <dl className="grid grid-cols-3 divide-x divide-black/[0.08]">
          <MetricReadout
            label="Keyakinan"
            value={<AnimatedNumber value={confidence} decimals={1} suffix="%" duration={0.34} />}
            tone={isInfected ? 'text-[#B3245F]' : 'text-[#0F8A5F]'}
          />
          <MetricReadout
            label="Raw Sigmoid"
            value={<AnimatedNumber value={raw_sigmoid} decimals={3} duration={0.34} />}
          />
          <MetricReadout label="Ambang Batas" value={Number(threshold).toFixed(2)} />
        </dl>

        <div className="flex flex-col justify-center px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#0B0C0E]">Sumbu Keputusan Sigmoid</span>
            <span className="tabular-metric font-mono text-[#6E7178]">
              {Number(raw_sigmoid).toFixed(3)} {raw_sigmoid < threshold ? '<' : '≥'}{' '}
              {Number(threshold).toFixed(2)}
            </span>
          </div>

          <div className="relative mt-3 h-2 w-full rounded-full bg-black/[0.07]">
            <div
              className="absolute inset-y-0 left-0 rounded-l-full bg-[#B3245F]/35"
              style={{ width: `${thresholdPct}%` }}
            />
            <div
              className="absolute inset-y-0 right-0 rounded-r-full bg-[#0F8A5F]/35"
              style={{ left: `${thresholdPct}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-1 h-4 w-px bg-[#0B0C0E]"
              style={{ left: `${thresholdPct}%` }}
              title={`Ambang Batas ${Number(threshold).toFixed(2)}`}
            />
            <motion.span
              aria-hidden="true"
              initial={reduced ? false : { left: `${thresholdPct}%` }}
              animate={{ left: `${markerPct}%` }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 24 }}
              className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ${
                isInfected ? 'bg-[#B3245F]' : 'bg-[#0F8A5F]'
              }`}
            />
          </div>

          <div className="tabular-metric mt-2 flex items-center justify-between font-mono text-[10px] text-[#6E7178]">
            <span>0.00 Parasitized</span>
            <span>Ambang {Number(threshold).toFixed(2)}</span>
            <span>1.00 Uninfected</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function MetricReadout({ label, value, tone = 'text-[#0B0C0E]' }) {
  return (
    <div className="px-4 py-3.5 sm:px-6">
      <dt className="font-mono text-[11px] text-[#6E7178]">{label}</dt>
      <dd className={`tabular-metric mt-1 font-display text-3xl font-light tracking-[-0.04em] sm:text-4xl ${tone}`}>
        {value}
      </dd>
    </div>
  );
}
