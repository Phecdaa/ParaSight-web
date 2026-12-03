import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

// 60fps Volumetric Darkfield Microscopy Canvas
// 3 depth-of-field planes: deep bokeh, mid biconcave erythrocyte rings with central pallor, foreground micro-motes
const CELL_SEEDS = [
  { x: 0.12, y: 0.22, r: 108, z: 0.28, tilt: 0.92, rot: 0.4, crimson: false },
  { x: 0.86, y: 0.2, r: 138, z: 0.24, tilt: 0.88, rot: -0.6, crimson: false },
  { x: 0.79, y: 0.77, r: 94, z: 0.58, tilt: 0.94, rot: 1.1, crimson: true },
  { x: 0.19, y: 0.79, r: 118, z: 0.34, tilt: 0.9, rot: -0.9, crimson: false },
  { x: 0.51, y: 0.11, r: 74, z: 0.46, tilt: 0.96, rot: 0.2, crimson: false },
  { x: 0.92, y: 0.52, r: 66, z: 0.68, tilt: 0.91, rot: 0.7, crimson: false },
  { x: 0.07, y: 0.55, r: 78, z: 0.44, tilt: 0.93, rot: -0.4, crimson: false },
  { x: 0.34, y: 0.89, r: 62, z: 0.64, tilt: 0.9, rot: 1.4, crimson: true },
  { x: 0.67, y: 0.88, r: 76, z: 0.42, tilt: 0.95, rot: -1.1, crimson: false },
  { x: 0.28, y: 0.36, r: 44, z: 0.76, tilt: 0.94, rot: 0.5, crimson: false },
  { x: 0.73, y: 0.38, r: 48, z: 0.72, tilt: 0.92, rot: -0.8, crimson: false },
];

const MOTE_SEEDS = Array.from({ length: 22 }, (_, i) => ({
  x: ((i * 37.3 + 11) % 96) / 100 + 0.02,
  y: ((i * 53.7 + 7) % 94) / 100 + 0.03,
  r: 1.1 + (i % 3) * 0.65,
  z: 0.65 + (i % 4) * 0.12,
  phase: i * 0.91,
}));

export default function OpticalFieldCanvas({ className = '' }) {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

    const cells = CELL_SEEDS.map((s, i) => ({ ...s, phase: i * 1.18 }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeMs) => {
      const t = timeMs * 0.00042;
      ctx.clearRect(0, 0, width, height);

      // Smooth inertial focal-plane shift responding to cursor
      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      // Rotating condenser caustic cone
      const cx = width * 0.5 + pointer.x * 26;
      const cy = height * 0.48 + pointer.y * 22;
      const coneR = Math.max(width, height) * 0.62;
      const cone = ctx.createRadialGradient(cx, cy, coneR * 0.05, cx, cy, coneR);
      cone.addColorStop(0, 'rgba(250, 250, 248, 0.055)');
      cone.addColorStop(0.45, 'rgba(250, 250, 248, 0.018)');
      cone.addColorStop(0.75, 'rgba(225, 29, 72, 0.014)');
      cone.addColorStop(1, 'rgba(5, 6, 7, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, width, height);

      // Subtle concentric condenser diffraction rings around optical center
      const baseRing = Math.min(width, height) * 0.34;
      for (let k = 0; k < 2; k += 1) {
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          baseRing * (1 + k * 0.38) + (reduced ? 0 : Math.sin(t + k) * 4),
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = `rgba(250, 250, 248, ${0.028 - k * 0.01})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const scaleFactor = Math.max(0.55, Math.min(width, height) / 900);

      // Draw volumetric biconcave erythrocyte silhouettes across depth planes
      for (const cell of cells) {
        const driftX = reduced ? 0 : Math.sin(t + cell.phase) * 20 * cell.z;
        const driftY = reduced ? 0 : Math.cos(t * 0.82 + cell.phase) * 16 * cell.z;
        const px = cell.x * width + driftX + pointer.x * 54 * cell.z;
        const py = cell.y * height + driftY + pointer.y * 48 * cell.z;
        const radius = Math.max(22, cell.r * scaleFactor);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(cell.rot + (reduced ? 0 : Math.sin(t * 0.5 + cell.phase) * 0.08));
        ctx.scale(1, cell.tilt);

        // Biconcave optical profile: dark central pallor -> luminous peripheral rim -> soft halo
        const grad = ctx.createRadialGradient(0, 0, radius * 0.14, 0, 0, radius);
        if (cell.crimson) {
          grad.addColorStop(0, 'rgba(225, 29, 72, 0.008)');
          grad.addColorStop(0.46, 'rgba(225, 29, 72, 0.025)');
          grad.addColorStop(0.76, 'rgba(225, 29, 72, 0.085)');
          grad.addColorStop(0.89, 'rgba(251, 113, 133, 0.13)');
          grad.addColorStop(1, 'rgba(225, 29, 72, 0)');
        } else {
          grad.addColorStop(0, 'rgba(250, 250, 248, 0.004)');
          grad.addColorStop(0.45, 'rgba(250, 250, 248, 0.016)');
          grad.addColorStop(0.76, 'rgba(250, 250, 248, 0.045)');
          grad.addColorStop(0.88, 'rgba(250, 250, 248, 0.075)');
          grad.addColorStop(1, 'rgba(250, 250, 248, 0)');
        }

        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Specular optical edge refraction arc
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.85, -Math.PI * 0.78, -Math.PI * 0.12);
        ctx.strokeStyle = cell.crimson
          ? 'rgba(253, 164, 175, 0.24)'
          : 'rgba(250, 250, 248, 0.13)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Subtle inner pallor contour
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
        ctx.strokeStyle = cell.crimson
          ? 'rgba(251, 113, 133, 0.08)'
          : 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Tiny chromatin pinpoint inside crimson signature cells
        if (cell.crimson) {
          ctx.beginPath();
          ctx.arc(radius * 0.24, -radius * 0.14, Math.max(2, radius * 0.06), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(251, 113, 133, 0.28)';
          ctx.fill();
        }

        ctx.restore();
      }

      // Foreground suspended optical micro-motes
      for (const mote of MOTE_SEEDS) {
        const mx =
          mote.x * width +
          (reduced ? 0 : Math.cos(t * 1.1 + mote.phase) * 14 * mote.z) +
          pointer.x * 72 * mote.z;
        const my =
          mote.y * height +
          (reduced ? 0 : Math.sin(t * 0.95 + mote.phase) * 12 * mote.z) +
          pointer.y * 64 * mote.z;
        const alpha = 0.14 + (reduced ? 0.06 : (Math.sin(t * 1.8 + mote.phase) + 1) * 0.08);
        ctx.beginPath();
        ctx.arc(mx, my, mote.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(250, 250, 248, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = (now) => {
      if (!isVisible) return;
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    resize();
    drawFrame(0);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !reduced) {
          cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    if (!reduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
