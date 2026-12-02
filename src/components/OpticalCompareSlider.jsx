import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

const DEFAULT_BASE_PX = 320;

export default function OpticalCompareSlider({
  originalSrc,
  camSrc,
  zoom = 1,
  baseSize = DEFAULT_BASE_PX,
  compact = false,
  sliderId = 'optical-split-range',
}) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const frameRef = useRef(null);

  const frameSize = Math.round(baseSize * zoom);

  const updateFromClientX = (clientX) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, Math.round(pct))));
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  return (
    <div className="space-y-2.5">
      <div
        className={`mx-auto max-w-full overflow-auto rounded-lg border border-[#0F1D22]/[0.12] bg-[#091317] ${
          compact ? 'max-h-[300px] p-2' : 'max-h-[420px] p-3'
        }`}
      >
        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mx-auto select-none overflow-hidden rounded-md bg-[#091317] touch-none cursor-ew-resize"
          style={{
            width: `${frameSize}px`,
            height: `${frameSize}px`,
            maxWidth: zoom === 1 ? '100%' : 'none',
          }}
        >
          {/* Base layer: Grad-CAM */}
          <img
            src={camSrc}
            alt="Peta panas Grad-CAM"
            draggable={false}
            className="pointer-events-none h-full w-full object-contain"
          />
          {/* Clipped top layer: Original specimen */}
          <img
            src={originalSrc}
            alt="Citra sel darah asli"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          />

          <span className="pointer-events-none absolute left-2 top-2 rounded bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-[#0F1D22]">
            Asli
          </span>
          <span className="pointer-events-none absolute right-2 top-2 rounded bg-[#0E7490] px-1.5 py-0.5 text-[10px] font-semibold text-white">
            Grad-CAM
          </span>

          {/* Split hairline & handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white shadow"
            style={{ left: `${position}%` }}
          >
            <div
              className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0E7490] text-white shadow ${
                compact ? 'h-7 w-7' : 'h-9 w-9'
              }`}
            >
              <MoveHorizontal className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2.25} />
            </div>
          </div>
        </div>
      </div>

      <div className={`mx-auto flex items-center gap-2.5 ${compact ? 'max-w-full' : 'max-w-md'}`}>
        <label htmlFor={sliderId} className="shrink-0 text-xs font-semibold text-[#445860]">
          Geser
        </label>
        <input
          id={sliderId}
          type="range"
          min="0"
          max="100"
          value={position}
          aria-label="Posisi pembatas perbandingan Citra Asli dan Grad-CAM"
          aria-valuetext={`${position}% citra asli, ${100 - position}% Grad-CAM`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="flex-1 cursor-pointer"
        />
        <span className="tabular-metric w-9 text-right font-mono text-xs font-medium text-[#0E7490]">
          {position}%
        </span>
      </div>
    </div>
  );
}
