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

const ZOOM_STEPS = [1, 1.5, 2, 3];
const PREVIEW_BASE_PX = 216;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

function StageReticle() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-4 z-10">
      <span className="absolute left-0 top-0 h-4 w-4 border-l-[1.5px] border-t-[1.5px] border-[#0F1D22]/20" />
      <span className="absolute right-0 top-0 h-4 w-4 border-r-[1.5px] border-t-[1.5px] border-[#0F1D22]/20" />
      <span className="absolute bottom-0 left-0 h-4 w-4 border-b-[1.5px] border-l-[1.5px] border-[#0F1D22]/20" />
      <span className="absolute bottom-0 right-0 h-4 w-4 border-b-[1.5px] border-r-[1.5px] border-[#0F1D22]/20" />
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

  // Compact Pre-Analysis Optical Stage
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE4E8] px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F1D22]">
              {stagePreview ? stagePreview.name : 'Lensa Optik Siap'}
            </p>
            <p className="truncate text-xs text-[#445860]">
              {stagePreview?.isReference
                ? `Referensi · ${stagePreview.meta}`
                : stagePreview
                  ? stagePreview.meta
                  : 'Pilih spesimen atau unggah citra'}
            </p>
          </div>

          <div className="inline-flex items-center rounded-md border border-[#DCE4E8] bg-[#F7F9FA] p-0.5">
            <button
              type="button"
              disabled={!canZoomOut}
              onClick={() => canZoomOut && setZoom(ZOOM_STEPS[zoomIdx - 1])}
              aria-label="Perkecil pratinjau spesimen"
              title="Perkecil"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded text-[#445860] transition-colors duration-150 hover:bg-white hover:text-[#0F1D22] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
            >
              <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            <span className="tabular-metric min-w-[2.75rem] text-center text-xs font-semibold text-[#0F1D22]">
              {zoom}×
            </span>
            <button
              type="button"
              disabled={!canZoomIn}
              onClick={() => canZoomIn && setZoom(ZOOM_STEPS[zoomIdx + 1])}
              aria-label="Perbesar pratinjau spesimen"
              title="Perbesar"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded text-[#445860] transition-colors duration-150 hover:bg-white hover:text-[#0F1D22] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
            >
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Atur ulang zoom"
                title="Reset zoom"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded text-[#445860] transition-colors duration-150 hover:bg-white hover:text-[#0F1D22] sm:h-8 sm:w-8"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div
          className={`brightfield-well relative flex min-h-[260px] flex-1 flex-col items-center justify-center overflow-auto p-5 transition-colors duration-150 sm:min-h-[400px] sm:p-8 ${
            stageDrag ? 'ring-2 ring-inset ring-[#0E7490]' : ''
          }`}
        >
          <StageReticle />

          {stageDrag && (
            <div className="pointer-events-none absolute inset-4 z-20 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#0E7490] bg-white/95 text-center">
              <Upload className="h-7 w-7 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
              <p className="mt-2 font-display text-sm font-bold text-[#0F1D22]">
                Lepaskan citra pada lensa
              </p>
              <p className="mt-0.5 text-xs text-[#445860]">PNG, JPG, JPEG, WEBP (maks. 5 MB)</p>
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
                      : { opacity: 0, scale: 0.95, filter: 'blur(5px)' }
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
                      className="relative overflow-hidden rounded-lg border border-[#0F1D22]/[0.1] bg-white shadow-lg transition-[width] duration-200 ease-out"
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
                        className="block h-auto w-full object-contain"
                      />
                      {loading && (
                        <div
                          aria-hidden="true"
                          className="optical-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#0E7490]/30 to-transparent"
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      className="eyepiece-lens relative shrink-0 overflow-hidden rounded-full transition-[width,height] duration-200 ease-out"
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
                          className="optical-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#7DD3FC]/35 to-transparent"
                        />
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {loading && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-[#FDE68A] bg-[#FEF3C7] px-3.5 py-2 text-xs font-semibold text-[#92400E] shadow-sm">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#B45309]" strokeWidth={2} aria-hidden="true" />
                  <span className="tabular-metric">
                    {elapsedSeconds >= 5
                      ? `Membangunkan server cloud (±30–60 dtk)… ${elapsedSeconds} dtk`
                      : mode === 'smear'
                        ? 'Mensegmentasi sel & menghitung Parasitemia…'
                        : 'Menghitung klasifikasi & Grad-CAM…'}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE4E8] bg-[#FAFDFE] px-4 py-2.5 text-xs text-[#445860] sm:px-6">
          <span>{mode === 'smear' ? 'Watershed · MobileNetV2 · Grad-CAM' : 'MobileNetV2 · Grad-CAM'}</span>
          <span className="tabular-metric font-semibold">Zoom {zoom.toFixed(1)}×</span>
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
      <div className="bg-white">
        {/* Verdict Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4E8] px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#445860]">
              Apusan Multi-Sel · {item.name}
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0F1D22] sm:text-3xl">
              {total_cells === 0
                ? 'Tidak ada sel terdeteksi'
                : hasParasite
                  ? `Terdeteksi ${parasitized_count} sel terinfeksi`
                  : 'Tidak ditemukan parasit'}
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tabular-metric ${
              total_cells === 0
                ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
                : hasParasite
                  ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
                  : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
            }`}
          >
            {total_cells === 0 ? (
              <Info className="h-4 w-4 shrink-0 text-[#B45309]" strokeWidth={2} aria-hidden="true" />
            ) : hasParasite ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#BE123C]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857]" strokeWidth={2} aria-hidden="true" />
            )}
            <span>
              {total_cells === 0
                ? '0 Sel Terdeteksi'
                : `Parasitemia ${Number(parasitemia_rate).toFixed(1)}%`}
            </span>
          </span>
        </div>

        {/* Open Hairline Metric Strip */}
        <dl className="grid grid-cols-2 divide-y divide-[#DCE4E8] border-b border-[#DCE4E8] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <MetricReadout label="Total Sel" value={total_cells} />
          <MetricReadout
            label="Parasitized"
            value={parasitized_count}
            tone={parasitized_count > 0 ? 'text-[#BE123C]' : 'text-[#0F1D22]'}
          />
          <MetricReadout label="Uninfected" value={uninfected_count} tone="text-[#047857]" />
          <MetricReadout
            label="Parasitemia"
            value={`${Number(parasitemia_rate).toFixed(1)}%`}
            tone={hasParasite ? 'text-[#BE123C]' : 'text-[#0F1D22]'}
          />
        </dl>

        {message && (
          <div className="flex items-start gap-2 border-b border-[#DCE4E8] bg-[#FEF3C7] px-4 py-2.5 text-xs text-[#92400E] sm:px-6">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" strokeWidth={1.85} aria-hidden="true" />
            <span>{message}</span>
          </div>
        )}

        {/* Annotated Smear Map (Sharp Fit + Drag-to-Pan + Fullscreen Lightbox) */}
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
      </div>
    );
  }

  // Single-Cell Result Readout
  const { prediction, confidence, raw_sigmoid, threshold = 0.5 } = item.result;
  const isInfected = prediction === 'Parasitized';
  const markerPct = Math.min(100, Math.max(0, Number(raw_sigmoid) * 100));
  const thresholdPct = Math.min(100, Math.max(0, Number(threshold) * 100));

  return (
    <div className="bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4E8] px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[#445860]">
            Sel Tunggal · {item.name}
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0F1D22] sm:text-3xl">
            {isInfected ? 'Terdeteksi Parasit Malaria' : 'Tidak Terinfeksi Parasit'}
          </h2>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            isInfected
              ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
              : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
          }`}
        >
          {isInfected ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#BE123C]" strokeWidth={2} aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857]" strokeWidth={2} aria-hidden="true" />
          )}
          <span>{prediction}</span>
        </span>
      </div>

      {/* Open Hairline Metric Strip + Calibrated Sigmoid Axis */}
      <div className="grid grid-cols-1 divide-y divide-[#DCE4E8] border-b border-[#DCE4E8] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:divide-x xl:divide-y-0">
        <dl className="grid grid-cols-3 divide-x divide-[#DCE4E8]">
          <MetricReadout
            label="Keyakinan"
            value={`${Number(confidence).toFixed(1)}%`}
            tone={isInfected ? 'text-[#BE123C]' : 'text-[#047857]'}
          />
          <MetricReadout label="Raw Sigmoid" value={Number(raw_sigmoid).toFixed(3)} />
          <MetricReadout label="Ambang Batas" value={Number(threshold).toFixed(2)} />
        </dl>

        <div className="flex flex-col justify-center px-4 py-3.5 sm:px-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0F1D22]">Sumbu Keputusan Sigmoid</span>
            <span className="tabular-metric font-semibold text-[#445860]">
              {Number(raw_sigmoid).toFixed(3)} {raw_sigmoid < threshold ? '<' : '≥'}{' '}
              {Number(threshold).toFixed(2)}
            </span>
          </div>

          <div className="relative mt-2.5 h-2.5 w-full rounded-full bg-[#EBF1F4]">
            <div
              className="absolute inset-y-0 left-0 rounded-l-full bg-[#FECDD3]"
              style={{ width: `${thresholdPct}%` }}
            />
            <div
              className="absolute inset-y-0 right-0 rounded-r-full bg-[#A7F3D0]"
              style={{ left: `${thresholdPct}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-1 h-[18px] w-0.5 bg-[#0F1D22]"
              style={{ left: `${thresholdPct}%` }}
              title={`Ambang Batas ${Number(threshold).toFixed(2)}`}
            />
            <motion.span
              aria-hidden="true"
              initial={{ left: `${thresholdPct}%` }}
              animate={{ left: `${markerPct}%` }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ${
                isInfected ? 'bg-[#BE123C]' : 'bg-[#047857]'
              }`}
            />
          </div>

          <div className="tabular-metric mt-1.5 flex items-center justify-between text-[11px] font-semibold text-[#445860]">
            <span>0.00 Parasitized</span>
            <span>Ambang {Number(threshold).toFixed(2)}</span>
            <span>1.00 Uninfected</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricReadout({ label, value, tone = 'text-[#0F1D22]' }) {
  return (
    <div className="px-4 py-3 sm:px-6">
      <dt className="text-xs text-[#445860]">{label}</dt>
      <dd className={`tabular-metric mt-1 font-display text-xl font-bold sm:text-2xl ${tone}`}>
        {value}
      </dd>
    </div>
  );
}
