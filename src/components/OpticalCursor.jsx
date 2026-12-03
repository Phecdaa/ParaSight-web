import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

// Desktop-only optical reticle ring following pointer with spring lag
// Automatically hides on touch devices, under reduced motion, and inside loupe/inputs
export default function OpticalCursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState('default'); // 'default' | 'interactive' | 'hidden'

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 520, damping: 38, mass: 0.32 });
  const smoothY = useSpring(rawY, { stiffness: 520, damping: 38, mass: 0.32 });

  useEffect(() => {
    if (reduced || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target;
      if (!(target instanceof Element)) {
        setMode('default');
        return;
      }

      if (target.closest('[data-cursor="hide"], input, textarea, select, dialog')) {
        setMode('hidden');
      } else if (target.closest('button, a, [role="tab"], [data-cursor="open"]')) {
        setMode('interactive');
      } else {
        setMode('default');
      }
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const isExpanded = mode === 'interactive';
  const showRing = visible && mode !== 'hidden';
  const size = isExpanded ? 44 : 26;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
        willChange: 'transform, opacity',
      }}
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden mix-blend-difference lg:block"
    >
      <motion.div
        animate={{
          width: size,
          height: size,
          opacity: showRing ? (isExpanded ? 0.92 : 0.45) : 0,
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="relative -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FAFAF8]"
      >
        <span
          className={`absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FAFAF8] transition-opacity duration-150 ${
            isExpanded ? 'opacity-0' : 'opacity-80'
          }`}
        />
      </motion.div>
    </motion.div>
  );
}
