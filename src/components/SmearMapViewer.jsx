import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

const ZOOM_STEPS = [1, 1.5, 2, 3, 4];

export function computeSharpFitWidth(natW, natH, maxBoxW = 640, maxBoxH = 380) {
  const w = Math.max(1, Number(natW) || 1);
  const h = Math.max(1, Number(natH) || 1);
  // Prevent blurry upscaling on low-resolution screenshots/crops at default 1x
  const maxNaturalScale = 1.35;
  const capW = Math.min(maxBoxW, Math.round(w * maxNaturalScale));
  const capH = Math.min(maxBoxH, Math.round(h * maxNaturalScale));
  const scale = Math.min(capW / w, capH / h);
  return Math.max(180, Math.round(w * scale));
}

function InteractiveSmearCanvas({
  annotatedUrl,
  imageWidth,
  imageHeight,
  cells,
  selectedCellIndex,
  onSelectCell,
  zoom,
  baseWidth,
  maxViewportClass,
}) {
  const viewportRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });
  const [dragging, setDragging] = useState(false);

  const displayWidth = Math.round(baseWidth * zoom);

  // Smoothly center selected cell when zoomed in
  useEffect(() => {
    if (zoom <= 1 || !selectedCellIndex || !viewportRef.current) return;
    const cell = cells.find((c) => c.index === selectedCellIndex);
    if (!cell?.bbox) return;

    const vp = viewportRef.current;
    const [x1, y1, x2, y2] = cell.bbox;
    const cx = ((x1 + x2) / 2 / imageWidth) * displayWidth;
    const displayHeight = (displayWidth * imageHeight) / Math.max(1, imageWidth);
    const cy = ((y1 + y2) / 2 / imageHeight) * displayHeight;

    const targetLeft = Math.max(0, cx - vp.clientWidth / 2 + 24);
    const targetTop = Math.max(0, cy - vp.clientHeight / 2 + 24);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    vp.scrollTo({
      left: targetLeft,
      top: targetTop,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [selectedCellIndex, zoom, cells, imageWidth, imageHeight, displayWidth]);

  const handlePointerDown = (e) => {
    if (zoom <= 1 || e.button !== 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
    };
    setDragging(true);
  };

  const handlePointerMove = (e) => {
    const state = dragStateRef.current;
    if (!state.active || !viewportRef.current) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      state.moved = true;
    }
    if (state.moved) {
      viewportRef.current.scrollLeft = state.scrollLeft - dx;
      viewportRef.current.scrollTop = state.scrollTop - dy;
    }
  };

  const endDrag = () => {
    dragStateRef.current.active = false;
    setDragging(false);
  };

  const handleCellClick = (index) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    onSelectCell?.(index);
  };

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onPointerCancel={endDrag}
      className={`brightfield-well relative overflow-auto p-4 sm:p-6 ${maxViewportClass} ${
        zoom > 1 ? (dragging ? 'cursor-grabbing select-none' : 'cursor-grab') : ''
      }`}
    >
      <div className="flex min-h-[220px] min-w-full items-center justify-center">
        <div
          className="relative shrink-0 overflow-hidden rounded-md border border-[#C6D5DC] bg-white shadow-md transition-[width] duration-150 ease-out"
          style={{
            width: `${displayWidth}px`,
            maxWidth: zoom === 1 ? '100%' : 'none',
          }}
        >
          <img
            src={annotatedUrl}
            alt="Citra apusan darah dengan anotasi kotak sel"
            draggable={false}
            className="block h-auto w-full select-none"
          />

          {cells.length > 0 && (
            <>
              <svg
                viewBox={`0 0 ${imageWidth} ${imageHeight}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {cells.map((cell) => {
                  const [x1, y1, x2, y2] = cell.bbox;
                  const active = cell.index === selectedCellIndex;
                  const sw = Math.max(2, Math.round(Math.max(imageWidth, imageHeight) / 180));
                  return (
                    <rect
                      key={cell.index}
                      x={x1}
                      y={y1}
                      width={Math.max(1, x2 - x1)}
                      height={Math.max(1, y2 - y1)}
                      fill={active ? 'rgba(14, 116, 144, 0.24)' : 'transparent'}
                      stroke={active ? '#0E7490' : 'transparent'}
                      strokeWidth={sw}
                    />
                  );
                })}
              </svg>

              {cells.map((cell) => {
                const [x1, y1, x2, y2] = cell.bbox;
                const active = cell.index === selectedCellIndex;
                const left = (x1 / imageWidth) * 100;
                const top = (y1 / imageHeight) * 100;
                const width = (Math.max(1, x2 - x1) / imageWidth) * 100;
                const height = (Math.max(1, y2 - y1) / imageHeight) * 100;
                return (
                  <button
                    key={cell.index}
                    type="button"
                    onClick={() => handleCellClick(cell.index)}
                    aria-pressed={active}
                    aria-label={`Sel #${cell.index}: ${cell.prediction}, keyakinan ${Number(
                      cell.confidence
                    ).toFixed(1)}%`}
                    className={`absolute cursor-pointer rounded-sm transition-colors duration-150 ${
                      active ? 'ring-2 ring-[#0E7490]' : 'hover:bg-[#0E7490]/15'
                    }`}
                    style={{
                      left: `min(calc(100% - 22px), ${Math.max(0, left)}%)`,
                      top: `min(calc(100% - 22px), ${Math.max(0, top)}%)`,
                      width: `${width}%`,
                      height: `${height}%`,
                      minWidth: '22px',
                      minHeight: '22px',
                    }}
                  />
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ZoomControls({ zoom, onZoomChange, compact = false }) {
  const idx = ZOOM_STEPS.indexOf(zoom);
  const canOut = idx > 0;
  const canIn = idx < ZOOM_STEPS.length - 1;

  return (
    <div className="inline-flex items-center rounded-md border border-[#DCE4E8] bg-white p-0.5">
      <button
        type="button"
        disabled={!canOut}
        onClick={() => canOut && onZoomChange(ZOOM_STEPS[idx - 1])}
        aria-label="Perkecil tampilan apusan"
        title="Perkecil"
        className={`inline-flex cursor-pointer items-center justify-center rounded text-[#445860] transition-colors duration-150 hover:bg-[#F7F9FA] hover:text-[#0F1D22] disabled:cursor-not-allowed disabled:opacity-35 ${
          compact ? 'h-9 w-9 sm:h-8 sm:w-8' : 'h-11 w-11 sm:h-8 sm:w-8'
        }`}
      >
        <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
      </button>
      <span className="tabular-metric min-w-[2.75rem] text-center text-xs font-semibold text-[#0F1D22]">
        {zoom}×
      </span>
      <button
        type="button"
        disabled={!canIn}
        onClick={() => canIn && onZoomChange(ZOOM_STEPS[idx + 1])}
        aria-label="Perbesar tampilan apusan"
        title="Perbesar"
        className={`inline-flex cursor-pointer items-center justify-center rounded text-[#445860] transition-colors duration-150 hover:bg-[#F7F9FA] hover:text-[#0F1D22] disabled:cursor-not-allowed disabled:opacity-35 ${
          compact ? 'h-9 w-9 sm:h-8 sm:w-8' : 'h-11 w-11 sm:h-8 sm:w-8'
        }`}
      >
        <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
      </button>
      {zoom !== 1 && (
        <button
          type="button"
          onClick={() => onZoomChange(1)}
          aria-label="Atur ulang zoom ke pas di lensa"
          title="Pas di lensa (1×)"
          className={`inline-flex cursor-pointer items-center justify-center rounded text-[#445860] transition-colors duration-150 hover:bg-[#F7F9FA] hover:text-[#0F1D22] ${
            compact ? 'h-9 w-9 sm:h-8 sm:w-8' : 'h-11 w-11 sm:h-8 sm:w-8'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function SmearMapViewer({
  item,
  annotatedUrl,
  imageWidth,
  imageHeight,
  cells,
  selectedCellIndex,
  onSelectCell,
  onDownload,
}) {
  const [zoom, setZoom] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    setZoom(1);
    setModalZoom(1);
  }, [item?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modalOpen) {
      if (!dialog.open) dialog.showModal();
      closeBtnRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [modalOpen]);

  const inlineBaseWidth = computeSharpFitWidth(imageWidth, imageHeight, 640, 380);
  const modalBaseWidth = computeSharpFitWidth(imageWidth, imageHeight, 920, 620);
  const selectedCell = cells.find((c) => c.index === selectedCellIndex) || null;

  return (
    <div>
      {/* Inline Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE4E8] bg-[#FAFDFE] px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="font-display text-sm font-bold text-[#0F1D22]">
            Peta Anotasi Apusan
          </span>
          <span className="tabular-metric hidden text-[#445860] sm:inline">
            {imageWidth}×{imageHeight} px
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ZoomControls zoom={zoom} onZoomChange={setZoom} />

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setModalZoom(zoom);
              setModalOpen(true);
            }}
            title="Buka tampilan layar penuh"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
            <span className="hidden sm:inline">Layar Penuh</span>
          </button>

          <button type="button" className="btn-secondary" onClick={onDownload}>
            <Download className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
            <span className="hidden sm:inline">Unduh JPG</span>
          </button>
        </div>
      </div>

      {/* Inline Bounded Optical Canvas */}
      <InteractiveSmearCanvas
        annotatedUrl={annotatedUrl}
        imageWidth={imageWidth}
        imageHeight={imageHeight}
        cells={cells}
        selectedCellIndex={selectedCellIndex}
        onSelectCell={onSelectCell}
        zoom={zoom}
        baseWidth={inlineBaseWidth}
        maxViewportClass="max-h-[440px]"
      />

      {/* Legend + Selected Cell Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE4E8] bg-[#FAFDFE] px-4 py-2.5 text-xs text-[#445860] sm:px-6">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#BE123C] bg-[#FFF1F2]" />
            <span>Parasitized</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#047857] bg-[#ECFDF5]" />
            <span>Uninfected</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[#0E7490] bg-[#EBF1F4]" />
            <span>Aktif</span>
          </span>
          {zoom > 1 && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#0E7490]">
              <Move className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              <span>Geser untuk menelusuri</span>
            </span>
          )}
        </div>

        {selectedCell ? (
          <p className="tabular-metric font-semibold text-[#0F1D22]">
            Sel #{selectedCell.index} · {selectedCell.prediction} ·{' '}
            {Number(selectedCell.confidence).toFixed(1)}% · Sigmoid{' '}
            {Number(selectedCell.raw_sigmoid).toFixed(3)}
          </p>
        ) : (
          <span>Klik sel pada gambar untuk melihat Grad-CAM</span>
        )}
      </div>

      {/* On-Demand Fullscreen Optical Lightbox (<dialog>) */}
      <dialog
        ref={dialogRef}
        aria-labelledby="smear-fullscreen-title"
        onCancel={(e) => {
          e.preventDefault();
          setModalOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setModalOpen(false);
        }}
        className="clinical-dialog m-auto h-[90vh] w-[calc(100%-1.5rem)] max-w-6xl overflow-hidden rounded-xl border border-[#DCE4E8] bg-white p-0 text-[#0F1D22] shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE4E8] bg-[#FAFDFE] px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <h3
                id="smear-fullscreen-title"
                className="truncate font-display text-sm font-bold text-[#0F1D22] sm:text-base"
              >
                Inspeksi Apusan — {item.name}
              </h3>
              <p className="tabular-metric text-xs text-[#445860]">
                {imageWidth}×{imageHeight} px · {cells.length} sel terdeteksi
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ZoomControls zoom={modalZoom} onZoomChange={setModalZoom} compact />
              <button type="button" className="btn-secondary" onClick={onDownload}>
                <Download className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
                <span className="hidden sm:inline">Unduh JPG</span>
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup tampilan layar penuh"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#DCE4E8] bg-white text-[#445860] transition-colors hover:bg-[#EBF1F4] hover:text-[#0F1D22]"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <InteractiveSmearCanvas
              annotatedUrl={annotatedUrl}
              imageWidth={imageWidth}
              imageHeight={imageHeight}
              cells={cells}
              selectedCellIndex={selectedCellIndex}
              onSelectCell={onSelectCell}
              zoom={modalZoom}
              baseWidth={modalBaseWidth}
              maxViewportClass="flex-1"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE4E8] bg-[#FAFDFE] px-4 py-2.5 text-xs text-[#445860] sm:px-5">
            <span>
              {modalZoom > 1
                ? 'Seret gambar untuk menelusuri sel · Klik kotak sel untuk memilih'
                : 'Gunakan tombol + untuk memperbesar atau klik kotak sel'}
            </span>
            {selectedCell && (
              <p className="tabular-metric font-semibold text-[#0F1D22]">
                Sel #{selectedCell.index} · {selectedCell.prediction} ·{' '}
                {Number(selectedCell.confidence).toFixed(1)}% · Sigmoid{' '}
                {Number(selectedCell.raw_sigmoid).toFixed(3)}
              </p>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
