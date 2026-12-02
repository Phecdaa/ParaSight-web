import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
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
      <div className="grid grid-cols-1 divide-y divide-[#DCE4E8] bg-white xl:grid-cols-[minmax(0,1fr)_400px] xl:divide-x xl:divide-y-0">
        {/* Left: Filterable Cell Table */}
        <div className="min-w-0 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-[#0F1D22]">
                Daftar Sel Terdeteksi
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Filter daftar sel"
              className="inline-flex flex-wrap rounded-md border border-[#DCE4E8] bg-[#EBF1F4] p-0.5 text-xs font-semibold"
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
                    className={`relative min-h-[44px] cursor-pointer rounded px-2.5 py-1 transition-colors duration-150 sm:min-h-[34px] ${
                      active ? 'text-[#0F1D22]' : 'text-[#445860] hover:text-[#0F1D22]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="smear-cell-filter-pill"
                        transition={TAB_SPRING}
                        className="absolute inset-0 rounded bg-white shadow-sm"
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
            <p className="mt-4 border-t border-[#DCE4E8] py-8 text-center text-xs text-[#445860]">
              Tidak ada sel yang cocok dengan filter ini.
            </p>
          ) : (
            <>
              {/* Mobile (< 640px): Un-clipped hairline list showing all 5 fields */}
              <ul className="mt-4 max-h-80 divide-y divide-[#DCE4E8] overflow-y-auto border-y border-[#DCE4E8] sm:hidden">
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
                          active ? 'bg-[#EBF1F4]' : 'bg-white hover:bg-[#F7F9FA]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`tabular-metric text-xs font-semibold ${
                                active ? 'text-[#0E7490]' : 'text-[#0F1D22]'
                              }`}
                            >
                              #{cell.index}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                                infected
                                  ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
                                  : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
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
                          <span className="tabular-metric shrink-0 text-xs font-semibold text-[#0F1D22]">
                            Keyakinan {Number(cell.confidence).toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex w-full items-center justify-between gap-2 text-xs text-[#445860]">
                          <span className="tabular-metric">
                            Sigmoid{' '}
                            <strong className="font-semibold text-[#0F1D22]">
                              {Number(cell.raw_sigmoid).toFixed(3)}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span>Grad-CAM</span>
                            {cell.gradcam_base64 ? (
                              <span className="inline-block rounded-full border border-[#DCE4E8] bg-[#F7F9FA] px-2 py-0.5 text-[11px] font-semibold text-[#0E7490]">
                                Tersedia
                              </span>
                            ) : (
                              <span className="font-semibold text-[#445860]">—</span>
                            )}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Tablet/Desktop (>= 640px): Open hairline table */}
              <div className="mt-4 hidden max-h-80 overflow-x-auto overflow-y-auto border-y border-[#DCE4E8] sm:block">
                <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 border-b border-[#DCE4E8] bg-[#EBF1F4] text-[#445860]">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Sel</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">Status</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Keyakinan</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Sigmoid</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Grad-CAM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE4E8] bg-white">
                    {filteredCells.map((cell) => {
                      const active = cell.index === selectedCell?.index;
                      const infected = cell.prediction === 'Parasitized';
                      return (
                        <tr
                          key={cell.index}
                          className={`transition-colors duration-100 ${
                            active ? 'bg-[#EBF1F4]' : 'hover:bg-[#F7F9FA]'
                          }`}
                        >
                          <td className="px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() => onSelectCell?.(cell.index)}
                              aria-current={active ? 'true' : undefined}
                              className={`tabular-metric inline-flex min-h-[32px] cursor-pointer items-center font-semibold ${
                                active ? 'text-[#0E7490]' : 'text-[#0F1D22] hover:text-[#0E7490]'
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
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                                  infected
                                    ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
                                    : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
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
                          <td className="tabular-metric px-3 py-2.5 text-right font-semibold text-[#0F1D22]">
                            {Number(cell.confidence).toFixed(1)}%
                          </td>
                          <td className="tabular-metric px-3 py-2.5 text-right text-[#445860]">
                            {Number(cell.raw_sigmoid).toFixed(3)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {cell.gradcam_base64 ? (
                              <span className="inline-block rounded-full border border-[#DCE4E8] bg-[#F7F9FA] px-2 py-0.5 text-[11px] font-semibold text-[#0E7490]">
                                Tersedia
                              </span>
                            ) : (
                              <span className="text-[#445860]">—</span>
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

        {/* Right: Per-Cell Grad-CAM Eyepiece */}
        <div className="flex min-w-0 flex-col justify-between bg-[#F7F9FA] p-4 sm:p-6">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-[#0F1D22]">
                  Grad-CAM Per Sel
                </h3>
                {selectedCell && (
                  <p className="mt-0.5 text-xs text-[#445860]">
                    <span className="tabular-metric font-semibold text-[#0F1D22]">
                      Sel #{selectedCell.index}
                    </span>{' '}
                    ·{' '}
                    <span className={cellInfected ? 'font-semibold text-[#BE123C]' : 'font-semibold text-[#047857]'}>
                      {selectedCell.prediction}
                    </span>
                  </p>
                )}
              </div>
              {selectedCell && (
                <span className="tabular-metric rounded-md border border-[#DCE4E8] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F1D22]">
                  {Number(selectedCell.confidence).toFixed(1)}%
                </span>
              )}
            </div>

            {/* Mode Tabs when both Original Crop & Grad-CAM are available */}
            {cellCam && cellOriginalUrl && (
              <div
                role="tablist"
                aria-label="Mode tampilan Grad-CAM per sel"
                className="mt-3 grid grid-cols-4 rounded-md border border-[#DCE4E8] bg-[#EBF1F4] p-0.5"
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
                      className={`relative inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded px-1.5 py-1 text-[11px] font-semibold transition-colors duration-150 sm:min-h-[32px] ${
                        active ? 'text-[#0F1D22]' : 'text-[#445860] hover:text-[#0F1D22]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="smear-cam-mode-pill"
                          transition={TAB_SPRING}
                          className="absolute inset-0 rounded bg-white shadow-sm"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        className="relative z-10 h-3 w-3 shrink-0 text-[#0E7490]"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span className="relative z-10 truncate">
                        {key === 'side' ? '2 Sisi' : key === 'original' ? 'Asli' : label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="brightfield-well mt-3 overflow-hidden rounded-lg border border-[#DCE4E8] p-3">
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
                          <div className="aspect-square overflow-hidden rounded-md border border-[#DCE4E8] bg-[#091317] p-1.5">
                            <img
                              src={cellOriginalUrl}
                              alt={`Citra asli Sel #${selectedCell.index}`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <figcaption className="mt-1.5 text-center text-[11px] font-semibold text-[#445860]">
                            Asli
                          </figcaption>
                        </figure>
                        <figure className="min-w-0">
                          <div className="aspect-square overflow-hidden rounded-md border border-[#DCE4E8] bg-[#091317] p-1.5">
                            <img
                              src={cellCam}
                              alt={`Grad-CAM Sel #${selectedCell.index}`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <figcaption className="mt-1.5 text-center text-[11px] font-semibold text-[#0E7490]">
                            Grad-CAM
                          </figcaption>
                        </figure>
                      </div>
                    )}

                    {(smearViewMode === 'overlay' || smearViewMode === 'original') && (
                      <div className="space-y-2.5">
                        <div className="mx-auto aspect-square max-w-[260px] overflow-hidden rounded-md border border-[#0F1D22]/[0.12] bg-[#091317] p-2">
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
                          <div className="flex items-center gap-2.5">
                            <label
                              htmlFor="smear-gradcam-opacity"
                              className="shrink-0 text-xs font-semibold text-[#445860]"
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
                              className="flex-1 cursor-pointer"
                            />
                            <span className="tabular-metric w-9 text-right font-mono text-xs font-medium text-[#0E7490]">
                              {smearOpacity}%
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="mx-auto aspect-square max-w-[260px] overflow-hidden rounded-md bg-[#091317] p-2">
                    <img
                      src={cellCam}
                      alt={`Peta panas Grad-CAM Sel #${selectedCell.index}`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center py-2 text-center">
                  {cellOriginalUrl && (
                    <div className="mb-3 h-40 w-40 overflow-hidden rounded-full border border-[#0F1D22]/[0.12] bg-[#091317] p-2 shadow-sm">
                      <img
                        src={cellOriginalUrl}
                        alt={`Citra asli Sel #${selectedCell?.index}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <p className="max-w-[260px] text-xs leading-relaxed text-[#445860]">
                    {cells.length === 0
                      ? 'Tidak ada sel yang dapat diinspeksi.'
                      : 'Citra asli sel terpilih. Grad-CAM dihitung otomatis untuk sel prioritas (Parasitized & batas ambang).'}
                  </p>
                  {camCells.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectCell?.(camCells[0].index)}
                      className="btn-secondary mt-3"
                    >
                      Buka Sel #{camCells[0].index} (Grad-CAM)
                    </button>
                  )}
                </div>
              )}
            </div>

            {selectedCell && (
              <dl className="mt-3.5 grid grid-cols-2 divide-x divide-[#DCE4E8] border-y border-[#DCE4E8] text-xs">
                <div className="py-2.5 pr-3">
                  <dt className="text-[#445860]">Raw Sigmoid</dt>
                  <dd className="tabular-metric mt-0.5 text-sm font-semibold text-[#0F1D22]">
                    {Number(selectedCell.raw_sigmoid).toFixed(3)}
                  </dd>
                </div>
                <div className="py-2.5 pl-3">
                  <dt className="text-[#445860]">Ambang Batas</dt>
                  <dd className="tabular-metric mt-0.5 text-sm font-semibold text-[#0F1D22]">
                    {Number(selectedCell.threshold ?? 0.5).toFixed(2)}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {cellCam && (
              <button
                type="button"
                className="btn-secondary w-full"
                onClick={() => downloadGradcam(item, selectedCell)}
              >
                <Download className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
                <span>Unduh Grad-CAM Sel #{selectedCell.index} (PNG)</span>
              </button>
            )}
            <button type="button" className="btn-secondary w-full" onClick={() => exportJson(item)}>
              <FileJson className="h-3.5 w-3.5 text-[#445860]" strokeWidth={1.85} aria-hidden="true" />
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
    <div className="flex flex-1 flex-col bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE4E8] px-4 py-3 sm:px-6">
        <h3 className="font-display text-base font-bold text-[#0F1D22]">
          Inspektor Optik Grad-CAM
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Mode tampilan Grad-CAM"
            className="inline-flex flex-wrap rounded-md border border-[#DCE4E8] bg-[#EBF1F4] p-0.5"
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
                  className={`relative inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition-colors duration-150 sm:min-h-[36px] ${
                    active ? 'text-[#0F1D22]' : 'text-[#445860] hover:text-[#0F1D22]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="gradcam-view-pill"
                      transition={TAB_SPRING}
                      className="absolute inset-0 rounded bg-white shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#0E7490]"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-md border border-[#DCE4E8] bg-[#F7F9FA] p-0.5">
            <button
              type="button"
              disabled={!canZoomOut}
              onClick={() => canZoomOut && setZoom(ZOOM_STEPS[zoomIdx - 1])}
              aria-label="Perkecil spesimen"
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
              aria-label="Perbesar spesimen"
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
      </div>

      {/* Central Optical Stage */}
      <div className="brightfield-well relative flex-1 p-4 sm:p-6">
        {viewMode === 'split' && (
          <OpticalCompareSlider originalSrc={item.previewUrl} camSrc={camUrl} zoom={zoom} />
        )}

        {viewMode === 'side' && (
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
            <figure className="min-w-0">
              <div className="max-h-[340px] overflow-auto rounded-lg border border-[#DCE4E8] bg-[#0F1D22] p-2">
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
              <figcaption className="mt-2 text-center text-xs font-semibold text-[#445860]">
                Citra Asli
              </figcaption>
            </figure>
            <figure className="min-w-0">
              <div className="max-h-[340px] overflow-auto rounded-lg border border-[#DCE4E8] bg-[#0F1D22] p-2">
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
              <figcaption className="mt-2 text-center text-xs font-semibold text-[#0E7490]">
                Peta Panas Grad-CAM
              </figcaption>
            </figure>
          </div>
        )}

        {(viewMode === 'overlay' || viewMode === 'original') && (
          <div className="mx-auto max-h-[420px] max-w-md overflow-auto rounded-lg border border-[#DCE4E8] bg-[#0F1D22] p-3">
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
        <div className="flex flex-wrap items-center gap-3 border-t border-[#DCE4E8] bg-[#F7F9FA] px-4 py-3 sm:px-6">
          <label htmlFor="gradcam-opacity" className="text-xs font-semibold text-[#0F1D22]">
            Opasitas Grad-CAM
          </label>
          <input
            id="gradcam-opacity"
            type="range"
            min="0"
            max="100"
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="min-w-[160px] flex-1 cursor-pointer"
          />
          <span className="tabular-metric w-10 text-right text-xs font-semibold text-[#0E7490]">
            {opacity}%
          </span>
        </div>
      )}

      {/* Legend + Exports */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE4E8] bg-white px-4 py-3 sm:px-6">
        <p className="text-xs text-[#445860]">
          Merah/kuning: fokus kandidat parasit · Biru: sitoplasma bersih.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => downloadGradcam(item)}>
            <Download className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
            <span>Unduh Grad-CAM (PNG)</span>
          </button>
          <button type="button" className="btn-secondary" onClick={() => exportJson(item)}>
            <FileJson className="h-3.5 w-3.5 text-[#445860]" strokeWidth={1.85} aria-hidden="true" />
            <span>Ekspor Laporan (JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
