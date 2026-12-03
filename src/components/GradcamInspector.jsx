import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Columns2,
  Download,
  Eye,
  FileJson,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toDataUrl } from '../services/api.js';
import { downloadGradcam, exportJson } from '../utils/export.js';
import { extractSmearCellCrop } from '../utils/cellCrop.js';
import OpticalCompareSlider from './OpticalCompareSlider.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';

const SINGLE_VIEW_MODES = [
  { key: 'split', label: 'Bandingkan', Icon: SlidersHorizontal },
  { key: 'overlay', label: 'Lapisan', Icon: Layers },
  { key: 'side', label: 'Berdampingan', Icon: Columns2 },
  { key: 'original', label: 'Citra Asli', Icon: Eye },
];

const ZOOM_STEPS = [1, 1.5, 2, 3];
const SINGLE_BASE_PX = 320;
const SIDE_BASE_PX = 260;
const TAB_SPRING = { type: 'spring', stiffness: 460, damping: 34 };

export default function GradcamInspector({ item, selectedCellIndex, onSelectCell }) {
  const [viewMode, setViewMode] = useState('split');
  const [opacity, setOpacity] = useState(75);
  const [zoom, setZoom] = useState(1);
  const [cellFilter, setCellFilter] = useState('all');
  const [smearViewMode, setSmearViewMode] = useState('split');
  const [smearOpacity, setSmearOpacity] = useState(75);
  const [cellOriginalUrl, setCellOriginalUrl] = useState('');
  const reduced = useReducedMotion();

  useEffect(() => {
    setZoom(1);
    setCellFilter('all');
  }, [item?.id]);

  const isSmear = item?.result?.mode === 'smear';
  const cells = item?.result?.cells || [];

  const camCells = useMemo(() => cells.filter((c) => Boolean(c.gradcam_base64)), [cells]);
  const infectedCells = useMemo(() => cells.filter((c) => c.prediction === 'Parasitized'), [cells]);

  const filteredCells = useMemo(() => {
    if (cellFilter === 'infected') return infectedCells;
    if (cellFilter === 'cam') return camCells;
    return cells;
  }, [cellFilter, cells, infectedCells, camCells]);

  const selectedSmearCell = useMemo(() => {
    if (!isSmear) return null;
    return cells.find((c) => c.index === selectedCellIndex) || camCells[0] || cells[0] || null;
  }, [isSmear, cells, selectedCellIndex, camCells]);

  // Extract pixel-aligned elliptical original cell crop from item.previewUrl for Smear compare slider
  useEffect(() => {
    if (!isSmear || !item?.previewUrl || !selectedSmearCell?.bbox) {
      setCellOriginalUrl('');
      return;
    }
    let cancelled = false;
    extractSmearCellCrop(
      item.previewUrl,
      selectedSmearCell.bbox,
      item.result.image_width,
      item.result.image_height,
      224
    )
      .then((url) => {
        if (!cancelled) setCellOriginalUrl(url);
      })
      .catch(() => {
        if (!cancelled) setCellOriginalUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [
    isSmear,
    item?.previewUrl,
    item?.result?.image_width,
    item?.result?.image_height,
    selectedSmearCell?.index,
    selectedSmearCell?.bbox,
  ]);

  if (!item) return null;

  // Multi-Cell Smear Breakdown + Per-Cell Interactive Grad-CAM Comparator
  if (isSmear) {
    const selectedCell = selectedSmearCell;
    const cellCam = toDataUrl(selectedCell?.gradcam_base64);
    const cellInfected = selectedCell?.prediction === 'Parasitized';

    return (
      <div className="grid grid-cols-1 divide-y divide-white/[0.08] bg-[#0D0F12] xl:grid-cols-[minmax(0,1fr)_404px] xl:divide-x xl:divide-y-0">
        {/* Left: Filterable Cell Table */}
        <div className="min-w-0 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-xl font-normal text-[#FAFAF8]">
              Daftar Sel Terdeteksi
            </h3>

            <div
              role="tablist"
              aria-label="Filter daftar sel"
              className="inline-flex flex-wrap rounded-full border border-white/[0.11] bg-[#050607] p-0.5 text-xs font-medium"
            >
              {[
                { key: 'all', label: `Semua (${cells.length})` },
                { key: 'infected', label: `Parasitized (${infectedCells.length})` },
                { key: 'cam', label: `Grad-CAM (${camCells.length})` },
              ].map((tab) => {
                const active = cellFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCellFilter(tab.key)}
                    className={`relative min-h-[40px] cursor-pointer rounded-full px-3 py-1 transition-colors duration-150 sm:min-h-[32px] ${
                      active ? 'text-[#050607]' : 'text-[#9096A0] hover:text-[#FAFAF8]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="smear-cell-filter-pill"
                        transition={TAB_SPRING}
                        className="absolute inset-0 rounded-full bg-[#FAFAF8]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredCells.length === 0 ? (
            <p className="mt-4 border-t border-white/[0.08] py-8 text-center text-xs text-[#9096A0]">
              Tidak ada sel yang cocok dengan filter ini.
            </p>
          ) : (
            <>
              {/* Mobile (< 640px): Un-clipped hairline list */}
              <ul className="mt-4 max-h-80 divide-y divide-white/[0.08] overflow-y-auto border-y border-white/[0.08] sm:hidden">
                {filteredCells.map((cell) => {
                  const active = cell.index === selectedCell?.index;
                  const infected = cell.prediction === 'Parasitized';
                  return (
                    <li key={cell.index}>
                      <button
                        type="button"
                        onClick={() => onSelectCell?.(cell.index)}
                        aria-current={active ? 'true' : undefined}
                        className={`flex min-h-[56px] w-full cursor-pointer flex-col justify-center gap-1.5 px-2.5 py-2.5 text-left transition-colors duration-100 ${
                          active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="tabular-metric font-mono text-xs font-semibold text-[#FAFAF8]">
                              #{cell.index}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                infected
                                  ? 'border-[#FB7185]/35 bg-[#E11D48]/15 text-[#FDA4AF]'
                                  : 'border-[#34D399]/35 bg-[#10B981]/15 text-[#6EE7B7]'
                              }`}
                            >
                              {infected ? (
                                <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                              )}
                              <span>{cell.prediction}</span>
                            </span>
                          </div>
                          <span className="tabular-metric shrink-0 font-mono text-xs text-[#FAFAF8]">
                            {Number(cell.confidence).toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex w-full items-center justify-between gap-2 text-xs text-[#9096A0]">
                          <span className="tabular-metric font-mono">
                            Sigmoid{' '}
                            <strong className="font-medium text-[#FAFAF8]">
                              {Number(cell.raw_sigmoid).toFixed(3)}
                            </strong>
                          </span>
                          <span>{cell.gradcam_base64 ? 'Grad-CAM tersedia' : '—'}</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Tablet/Desktop (>= 640px): Open darkroom hairline table */}
              <div className="mt-4 hidden max-h-80 overflow-x-auto overflow-y-auto border-y border-white/[0.08] sm:block">
                <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 border-b border-white/[0.08] bg-[#0B0D10] font-mono text-[11px] text-[#9096A0]">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-medium">Sel</th>
                      <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Keyakinan</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Sigmoid</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Grad-CAM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredCells.map((cell) => {
                      const active = cell.index === selectedCell?.index;
                      const infected = cell.prediction === 'Parasitized';
                      return (
                        <tr
                          key={cell.index}
                          className={`transition-colors duration-100 ${
                            active ? 'bg-white/[0.075]' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <td className="px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() => onSelectCell?.(cell.index)}
                              aria-current={active ? 'true' : undefined}
                              className={`tabular-metric inline-flex min-h-[30px] cursor-pointer items-center font-mono font-medium ${
                                active ? 'text-[#FAFAF8]' : 'text-[#B4BAC4] hover:text-white'
                              }`}
                            >
                              #{cell.index}
                            </button>
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() => onSelectCell?.(cell.index)}
                              className="inline-flex cursor-pointer items-center text-left"
                            >
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                  infected
                                    ? 'border-[#FB7185]/35 bg-[#E11D48]/15 text-[#FDA4AF]'
                                    : 'border-[#34D399]/35 bg-[#10B981]/15 text-[#6EE7B7]'
                                }`}
                              >
                                {infected ? (
                                  <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                                ) : (
                                  <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                                )}
                                <span>{cell.prediction}</span>
                              </span>
                            </button>
                          </td>
                          <td className="tabular-metric px-3 py-2.5 text-right font-mono font-medium text-[#FAFAF8]">
                            {Number(cell.confidence).toFixed(1)}%
                          </td>
                          <td className="tabular-metric px-3 py-2.5 text-right font-mono text-[#9096A0]">
                            {Number(cell.raw_sigmoid).toFixed(3)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {cell.gradcam_base64 ? (
                              <span className="inline-block rounded-full border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-[#FAFAF8]">
                                Tersedia
                              </span>
                            ) : (
                              <span className="text-[#9096A0]">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Right: Per-Cell Grad-CAM Darkroom Eyepiece */}
        <div className="flex min-w-0 flex-col justify-between bg-[#0B0D10] p-4 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-serif text-xl font-normal text-[#FAFAF8]">
                  Grad-CAM Per Sel
                </h3>
                {selectedCell && (
                  <p className="mt-0.5 font-mono text-xs text-[#9096A0]">
                    <span className="tabular-metric text-[#FAFAF8]">Sel #{selectedCell.index}</span> ·{' '}
                    <span className={cellInfected ? 'text-[#FB7185]' : 'text-[#34D399]'}>
                      {selectedCell.prediction}
                    </span>
                  </p>
                )}
              </div>
              {selectedCell && (
                <span className="tabular-metric rounded-full border border-white/15 bg-[#050607] px-2.5 py-1 font-mono text-xs font-medium text-[#FAFAF8]">
                  <AnimatedNumber value={selectedCell.confidence} decimals={1} suffix="%" duration={0.28} />
                </span>
              )}
            </div>

            {cellCam && cellOriginalUrl && (
              <div
                role="tablist"
                aria-label="Mode tampilan Grad-CAM per sel"
                className="mt-3.5 grid grid-cols-4 rounded-full border border-white/[0.11] bg-[#050607] p-0.5"
              >
                {SINGLE_VIEW_MODES.map(({ key, label, Icon }) => {
                  const active = smearViewMode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSmearViewMode(key)}
                      title={label}
                      className={`relative inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-full px-1.5 py-1 text-[11px] font-medium transition-colors duration-150 sm:min-h-[30px] ${
                        active ? 'text-[#050607]' : 'text-[#9096A0] hover:text-[#FAFAF8]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="smear-cam-mode-pill"
                          transition={TAB_SPRING}
                          className="absolute inset-0 rounded-full bg-[#FAFAF8]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="relative z-10 h-3 w-3 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                      <span className="relative z-10 whitespace-nowrap">
                        {key === 'split'
                          ? 'Geser'
                          : key === 'overlay'
                            ? 'Lapis'
                            : key === 'side'
                              ? '2 Sisi'
                              : 'Asli'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="darkroom-well mt-3.5 overflow-hidden rounded-xl border border-white/[0.09] p-3">
              {cellCam ? (
                cellOriginalUrl ? (
                  <>
                    {smearViewMode === 'split' && (
                      <OpticalCompareSlider
                        originalSrc={cellOriginalUrl}
                        camSrc={cellCam}
                        zoom={1}
                        baseSize={252}
                        compact
                        sliderId="smear-cell-split-range"
                      />
                    )}

                    {smearViewMode === 'side' && (
                      <div className="grid grid-cols-2 gap-2.5">
                        <figure className="min-w-0">
                          <div className="aspect-square overflow-hidden rounded-lg border border-white/12 bg-[#050607] p-1.5">
                            <img
                              src={cellOriginalUrl}
                              alt={`Citra asli Sel #${selectedCell.index}`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <figcaption className="mt-1.5 text-center font-mono text-[10px] text-[#9096A0]">
                            Asli
                          </figcaption>
                        </figure>
                        <figure className="min-w-0">
                          <div className="aspect-square overflow-hidden rounded-lg border border-white/12 bg-[#050607] p-1.5">
                            <img
                              src={cellCam}
                              alt={`Grad-CAM Sel #${selectedCell.index}`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <figcaption className="mt-1.5 text-center font-mono text-[10px] text-[#FB7185]">
                            Grad-CAM
                          </figcaption>
                        </figure>
                      </div>
                    )}

                    {(smearViewMode === 'overlay' || smearViewMode === 'original') && (
                      <div className="space-y-3">
                        <div className="mx-auto aspect-square max-w-[260px] overflow-hidden rounded-lg border border-white/12 bg-[#050607] p-2">
                          <div className="relative h-full w-full">
                            <img
                              src={cellOriginalUrl}
                              alt={`Citra asli Sel #${selectedCell.index}`}
                              className="h-full w-full object-contain"
                            />
                            {smearViewMode === 'overlay' && (
                              <img
                                src={cellCam}
                                alt={`Lapisan Grad-CAM Sel #${selectedCell.index}`}
                                className="absolute inset-0 h-full w-full object-contain"
                                style={{ opacity: smearOpacity / 100 }}
                              />
                            )}
                          </div>
                        </div>

                        {smearViewMode === 'overlay' && (
                          <div className="flex items-center gap-3">
                            <label
                              htmlFor="smear-gradcam-opacity"
                              className="shrink-0 font-mono text-[11px] text-[#9096A0]"
                            >
                              Opasitas
                            </label>
                            <input
                              id="smear-gradcam-opacity"
                              type="range"
                              min="0"
                              max="100"
                              value={smearOpacity}
                              onChange={(e) => setSmearOpacity(Number(e.target.value))}
                              className="optical-range flex-1"
                            />
                            <span className="tabular-metric w-9 text-right font-mono text-[11px] text-[#FAFAF8]">
                              {smearOpacity}%
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="mx-auto aspect-square max-w-[260px] overflow-hidden rounded-lg bg-[#050607] p-2">
                    <img
                      src={cellCam}
                      alt={`Peta panas Grad-CAM Sel #${selectedCell.index}`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center py-3 text-center">
                  {cellOriginalUrl && (
                    <div className="mb-3 h-40 w-40 overflow-hidden rounded-full border border-white/15 bg-[#050607] p-2">
                      <img
                        src={cellOriginalUrl}
                        alt={`Citra asli Sel #${selectedCell?.index}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <p className="max-w-[260px] text-xs leading-relaxed text-[#9096A0]">
                    {cells.length === 0
                      ? 'Tidak ada sel yang dapat diinspeksi.'
                      : 'Grad-CAM dihitung otomatis untuk sel prioritas (Parasitized & batas ambang).'}
                  </p>
                  {camCells.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectCell?.(camCells[0].index)}
                      className="btn-instrument mt-3"
                    >
                      Buka Sel #{camCells[0].index} (Grad-CAM)
                    </button>
                  )}
                </div>
              )}
            </div>

            {selectedCell && (() => {
              const cellThreshold = Number(selectedCell.threshold ?? 0.5);
              const cellSigmoid = Number(selectedCell.raw_sigmoid ?? 0);
              const cellThresholdPct = Math.min(100, Math.max(0, cellThreshold * 100));
              const cellMarkerPct = Math.min(100, Math.max(0, cellSigmoid * 100));

              return (
                <div className="mt-4 border-y border-white/[0.08] py-3">
                  <dl className="grid grid-cols-2 divide-x divide-white/[0.08] text-xs">
                    <div className="pr-3">
                      <dt className="font-mono text-[11px] text-[#9096A0]">Raw Sigmoid</dt>
                      <dd className="tabular-metric mt-0.5 font-mono text-sm font-medium text-[#FAFAF8]">
                        <AnimatedNumber value={cellSigmoid} decimals={3} duration={0.28} />
                      </dd>
                    </div>
                    <div className="pl-3">
                      <dt className="font-mono text-[11px] text-[#9096A0]">Ambang Batas</dt>
                      <dd className="tabular-metric mt-0.5 font-mono text-sm font-medium text-[#FAFAF8]">
                        {cellThreshold.toFixed(2)}
                      </dd>
                    </div>
                  </dl>

                  {/* Calibrated Per-Cell Sigmoid Threshold Axis */}
                  <div className="mt-3">
                    <div className="relative h-1.5 w-full rounded-full bg-white/10">
                      <div
                        className="absolute inset-y-0 left-0 rounded-l-full bg-[#E11D48]/45"
                        style={{ width: `${cellThresholdPct}%` }}
                      />
                      <div
                        className="absolute inset-y-0 right-0 rounded-r-full bg-[#10B981]/45"
                        style={{ left: `${cellThresholdPct}%` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -top-0.5 h-2.5 w-px bg-[#FAFAF8]"
                        style={{ left: `${cellThresholdPct}%` }}
                      />
                      <motion.span
                        aria-hidden="true"
                        initial={reduced ? false : { left: `${cellThresholdPct}%` }}
                        animate={{ left: `${cellMarkerPct}%` }}
                        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 24 }}
                        className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#050607] shadow ${
                          cellInfected ? 'bg-[#FB7185]' : 'bg-[#34D399]'
                        }`}
                      />
                    </div>
                    <div className="tabular-metric mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#9096A0]">
                      <span>0.00 Parasitized</span>
                      <span>1.00 Uninfected</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {cellCam && (
              <button
                type="button"
                className="btn-instrument w-full"
                onClick={() => downloadGradcam(item, selectedCell)}
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                <span>Unduh Grad-CAM Sel #{selectedCell.index} (PNG)</span>
              </button>
            )}
            <button type="button" className="btn-instrument w-full" onClick={() => exportJson(item)}>
              <FileJson className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Ekspor Laporan (JSON)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Single-Cell Integrated Grad-CAM Inspector
  const camUrl = toDataUrl(item.result.gradcam_base64);
  const zoomIdx = ZOOM_STEPS.indexOf(zoom);
  const canZoomOut = zoomIdx > 0;
  const canZoomIn = zoomIdx < ZOOM_STEPS.length - 1;
  const singleFrameSize = Math.round(SINGLE_BASE_PX * zoom);
  const sideFrameSize = Math.round(SIDE_BASE_PX * zoom);

  return (
    <div className="flex flex-1 flex-col bg-[#0D0F12]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0D10] px-4 py-3 sm:px-6">
        <h3 className="font-serif text-xl font-normal text-[#FAFAF8]">
          Inspektor Optik Grad-CAM
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Mode tampilan Grad-CAM"
            className="inline-flex flex-wrap rounded-full border border-white/[0.11] bg-[#050607] p-0.5"
          >
            {SINGLE_VIEW_MODES.map(({ key, label, Icon }) => {
              const active = viewMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(key)}
                  className={`relative inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 sm:min-h-[32px] ${
                    active ? 'text-[#050607]' : 'text-[#9096A0] hover:text-[#FAFAF8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="gradcam-view-pill"
                      transition={TAB_SPRING}
                      className="absolute inset-0 rounded-full bg-[#FAFAF8]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-lg border border-white/[0.11] bg-[#12151A] p-0.5">
            <button
              type="button"
              disabled={!canZoomOut}
              onClick={() => canZoomOut && setZoom(ZOOM_STEPS[zoomIdx - 1])}
              aria-label="Perkecil spesimen"
              title="Perkecil"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded text-[#9096A0] transition-colors duration-150 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 sm:h-8 sm:w-8"
            >
              <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            <span className="tabular-metric min-w-[2.75rem] text-center font-mono text-xs font-medium text-[#FAFAF8]">
              {zoom}×
            </span>
            <button
              type="button"
              disabled={!canZoomIn}
              onClick={() => canZoomIn && setZoom(ZOOM_STEPS[zoomIdx + 1])}
              aria-label="Perbesar spesimen"
              title="Perbesar"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded text-[#9096A0] transition-colors duration-150 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 sm:h-8 sm:w-8"
            >
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Atur ulang zoom"
                title="Reset zoom"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded text-[#9096A0] transition-colors duration-150 hover:bg-white/10 hover:text-white sm:h-8 sm:w-8"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Central Darkroom Stage */}
      <div className="darkroom-well relative flex-1 p-5 sm:p-8">
        {viewMode === 'split' && (
          <OpticalCompareSlider originalSrc={item.previewUrl} camSrc={camUrl} zoom={zoom} />
        )}

        {viewMode === 'side' && (
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
            <figure className="min-w-0">
              <div className="max-h-[340px] overflow-auto rounded-xl border border-white/[0.1] bg-[#050607] p-2">
                <div
                  className="mx-auto"
                  style={{ width: `${sideFrameSize}px`, height: `${sideFrameSize}px` }}
                >
                  <img
                    src={item.previewUrl}
                    alt="Citra sel darah asli"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <figcaption className="mt-2 text-center font-mono text-xs text-[#9096A0]">
                Citra Asli
              </figcaption>
            </figure>
            <figure className="min-w-0">
              <div className="max-h-[340px] overflow-auto rounded-xl border border-white/[0.1] bg-[#050607] p-2">
                <div
                  className="mx-auto"
                  style={{ width: `${sideFrameSize}px`, height: `${sideFrameSize}px` }}
                >
                  <img
                    src={camUrl}
                    alt="Peta panas Grad-CAM"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <figcaption className="mt-2 text-center font-mono text-xs text-[#FB7185]">
                Peta Panas Grad-CAM
              </figcaption>
            </figure>
          </div>
        )}

        {(viewMode === 'overlay' || viewMode === 'original') && (
          <div className="mx-auto max-h-[420px] max-w-md overflow-auto rounded-xl border border-white/[0.1] bg-[#050607] p-3">
            <div
              className="relative mx-auto"
              style={{ width: `${singleFrameSize}px`, height: `${singleFrameSize}px` }}
            >
              <img
                src={item.previewUrl}
                alt="Citra sel darah asli"
                className="h-full w-full object-contain"
              />
              {viewMode === 'overlay' && (
                <img
                  src={camUrl}
                  alt="Lapisan peta panas Grad-CAM"
                  className="absolute inset-0 h-full w-full object-contain"
                  style={{ opacity: opacity / 100 }}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Overlay Opacity Row */}
      {viewMode === 'overlay' && (
        <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.08] bg-[#0B0D10] px-4 py-3 sm:px-6">
          <label htmlFor="gradcam-opacity" className="font-mono text-xs text-[#9096A0]">
            Opasitas Grad-CAM
          </label>
          <input
            id="gradcam-opacity"
            type="range"
            min="0"
            max="100"
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="optical-range min-w-[160px] flex-1"
          />
          <span className="tabular-metric w-10 text-right font-mono text-xs text-[#FAFAF8]">
            {opacity}%
          </span>
        </div>
      )}

      {/* Legend + Exports */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0B0D10] px-4 py-3 sm:px-6">
        <p className="font-mono text-[11px] text-[#9096A0]">
          Merah/kuning = fokus parasit
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-instrument" onClick={() => downloadGradcam(item)}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Unduh Grad-CAM (PNG)</span>
          </button>
          <button type="button" className="btn-instrument" onClick={() => exportJson(item)}>
            <FileJson className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Ekspor Laporan (JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
