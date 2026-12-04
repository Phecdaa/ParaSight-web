import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function WipeCompare({
  leftSrc,
  rightSrc,
  leftAlt,
  rightAlt,
  leftLabel,
  rightLabel,
  sliderId,
  circular = false,
  initialPosition = 46,
  maxWidthClass = 'max-w-[684px]',
}) {
  const [pos, setPos] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);
  const ref = useRef(null);

  const setFromClientX = (clientX) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    setPos(Math.min(100, Math.max(0, Math.round(((clientX - rect.left) / rect.width) * 100))));
  };

  return (
    <div className={`mx-auto flex w-full ${maxWidthClass} select-none flex-col items-center`}>
      {circular && (
        <div className="mb-3 flex w-full items-center justify-between">
          <span className="rounded-full border border-black/[0.09] bg-white px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#0B0C0E] shadow-sm">
            {leftLabel}
          </span>
          <span className="rounded-full bg-[#B3245F] px-2.5 py-0.5 font-mono text-[10px] font-medium text-white shadow-sm">
            {rightLabel}
          </span>
        </div>
      )}

      <div className={`w-full ${circular ? '' : 'print-frame'}`}>
        <div
          ref={ref}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setDragging(true);
            setFromClientX(e.clientX);
          }}
          onPointerMove={(e) => dragging && setFromClientX(e.clientX)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className={`relative w-full overflow-hidden touch-none cursor-ew-resize ${
            circular ? 'specimen-disc aspect-square' : 'aspect-[507/397] rounded-[3px] bg-[#ECECE8]'
          }`}
        >
          <img
            src={rightSrc}
            alt={rightAlt}
            draggable={false}
            className={`pointer-events-none h-full w-full ${
              circular ? 'aperture-mask object-contain p-[5%]' : 'object-cover'
            }`}
          />
          <img
            src={leftSrc}
            alt={leftAlt}
            draggable={false}
            className={`pointer-events-none absolute inset-0 h-full w-full ${
              circular ? 'aperture-mask object-contain p-[5%]' : 'object-cover'
            }`}
            style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          />

          {!circular && (
            <>
              <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-black/[0.09] bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#0B0C0E] shadow-sm">
                {leftLabel}
              </span>
              <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#B3245F] px-2.5 py-0.5 font-mono text-[10px] font-medium text-white shadow-sm">
                {rightLabel}
              </span>
            </>
          )}

          {/* Split line & Ink handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white shadow"
            style={{ left: `${pos}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0B0C0E] text-white shadow-md">
              <MoveHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex w-full items-center gap-3">
        <label htmlFor={sliderId} className="shrink-0 font-mono text-[11px] text-[#6E7178]">
          Geser
        </label>
        <input
          id={sliderId}
          type="range"
          min="0"
          max="100"
          value={pos}
          aria-label={`Perbandingan ${leftLabel} dan ${rightLabel}`}
          aria-valuetext={`${pos}% ${leftLabel}, ${100 - pos}% ${rightLabel}`}
          onChange={(e) => setPos(Number(e.target.value))}
          className="gallery-range flex-1"
        />
        <span className="tabular-metric w-9 text-right font-mono text-[11px] text-[#0B0C0E]">
          {pos}%
        </span>
      </div>
    </div>
  );
}
