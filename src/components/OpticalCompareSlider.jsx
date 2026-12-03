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
    <div className="select-none space-y-3">
      <div
        className={`mx-auto max-w-full overflow-auto rounded-xl border border-white/[0.1] bg-[#050607] ${
          compact ? 'max-h-[300px] p-2' : 'max-h-[420px] p-3'
        }`}
      >
        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mx-auto select-none overflow-hidden rounded-lg bg-[#050607] touch-none cursor-ew-resize"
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

          <span className="pointer-events-none absolute left-2 top-2 rounded-full border border-white/15 bg-[#050607]/85 px-2 py-0.5 font-mono text-[10px] font-medium text-[#FAFAF8]">
            Asli
          </span>
          <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-[#E11D48] px-2 py-0.5 font-mono text-[10px] font-medium text-white">
            Grad-CAM
          </span>

          {/* Split hairline & Leica handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-px bg-[#FAFAF8] shadow-[0_0_12px_rgba(250,250,248,0.5)]"
            style={{ left: `${position}%` }}
          >
            <div
              className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#050607] text-[#FAFAF8] shadow-xl ${
                compact ? 'h-7 w-7' : 'h-9 w-9'
              }`}
            >
              <MoveHorizontal className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2} />
            </div>
          </div>
        </div>
      </div>

      <div className={`mx-auto flex items-center gap-3 ${compact ? 'max-w-full' : 'max-w-md'}`}>
        <label htmlFor={sliderId} className="shrink-0 font-mono text-[11px] text-[#9096A0]">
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
          className="optical-range flex-1"
        />
        <span className="tabular-metric w-9 text-right font-mono text-[11px] text-[#FAFAF8]">
          {position}%
        </span>
      </div>
    </div>
  );
}
