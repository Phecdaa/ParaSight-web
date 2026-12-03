import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

// Lightweight 60fps darkfield microscopy depth-of-field canvas
// Renders soft out-of-focus erythrocyte rings & caustic optical bokeh
const RING_SEEDS = [
  { x: 0.14, y: 0.24, r: 92, z: 0.35, vx: 0.004, vy: 0.0025, crimson: false },
  { x: 0.84, y: 0.22, r: 124, z: 0.28, vx: -0.003, vy: 0.002, crimson: false },
  { x: 0.78, y: 0.76, r: 84, z: 0.55, vx: -0.0045, vy: -0.003, crimson: true },
  { x: 0.22, y: 0.78, r: 112, z: 0.32, vx: 0.0035, vy: -0.0022, crimson: false },
  { x: 0.52, y: 0.14, r: 64, z: 0.48, vx: 0.0022, vy: 0.003, crimson: false },
  { x: 0.91, y: 0.52, r: 58, z: 0.65, vx: -0.0028, vy: 0.0032, crimson: false },
  { x: 0.08, y: 0.54, r: 70, z: 0.42, vx: 0.0032, vy: -0.0018, crimson: false },
  { x: 0.36, y: 0.88, r: 54, z: 0.62, vx: 0.0025, vy: -0.0028, crimson: false },
  { x: 0.66, y: 0.86, r: 68, z: 0.45, vx: -0.003, vy: -0.002, crimson: false },
];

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

    const rings = RING_SEEDS.map((s, i) => ({
      ...s,
      phase: i * 1.15,
    }));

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
      const t = timeMs * 0.00045;
      ctx.clearRect(0, 0, width, height);

      // Inertial optical focal-plane drift following pointer
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      // Subtle central condenser light cone
      const cx = width * 0.5 + pointer.x * 16;
      const cy = height * 0.5 + pointer.y * 16;
      const cone = ctx.createRadialGradient(
        cx,
        cy,
        Math.min(width, height) * 0.06,
        cx,
        cy,
        Math.max(width, height) * 0.58
      );
      cone.addColorStop(0, 'rgba(255, 255, 255, 0.045)');
      cone.addColorStop(0.55, 'rgba(255, 255, 255, 0.012)');
      cone.addColorStop(1, 'rgba(5, 6, 7, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, width, height);

      // Draw out-of-focus darkfield erythrocyte depth rings
      const scaleFactor = Math.min(width, height) / 900;
      for (const ring of rings) {
        const driftX = reduced ? 0 : Math.sin(t + ring.phase) * 18 * ring.z;
        const driftY = reduced ? 0 : Math.cos(t * 0.85 + ring.phase) * 14 * ring.z;
        const px = ring.x * width + driftX + pointer.x * 42 * ring.z;
        const py = ring.y * height + driftY + pointer.y * 42 * ring.z;
        const radius = Math.max(26, ring.r * Math.max(0.55, scaleFactor));

        // Soft biconcave disc glow
        const grad = ctx.createRadialGradient(px, py, radius * 0.2, px, py, radius);
        if (ring.crimson) {
          grad.addColorStop(0, 'rgba(225, 29, 72, 0.01)');
          grad.addColorStop(0.68, 'rgba(225, 29, 72, 0.065)');
          grad.addColorStop(0.86, 'rgba(251, 113, 133, 0.095)');
          grad.addColorStop(1, 'rgba(225, 29, 72, 0)');
        } else {
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.005)');
          grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.035)');
          grad.addColorStop(0.88, 'rgba(255, 255, 255, 0.06)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Delicate specular optical edge ring
        ctx.beginPath();
        ctx.arc(px, py, radius * 0.84, 0, Math.PI * 2);
        ctx.strokeStyle = ring.crimson
          ? 'rgba(251, 113, 133, 0.12)'
          : 'rgba(255, 255, 255, 0.055)';
        ctx.lineWidth = 1;
        ctx.stroke();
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
