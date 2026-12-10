import { motion } from 'motion/react';
import { ParaSightMonogram } from './BrandMark.jsx';

const WIPE_EASE = [0.23, 1, 0.32, 1];

export default function ViewTransitionWipe({ phase }) {
  if (phase === 'idle') return null;

  const isCovering = phase === 'covering';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleY: 0 }}
      animate={{ scaleY: isCovering ? 1 : 0 }}
      transition={{ duration: 0.22, ease: WIPE_EASE }}
      style={{
        transformOrigin: isCovering ? 'bottom' : 'top',
        willChange: 'transform',
      }}
      className="pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-[#090A0C]"
    >
      <motion.div
        animate={{
          opacity: isCovering ? 1 : 0,
          scale: isCovering ? 1 : 0.94,
        }}
        transition={{ duration: 0.16, ease: WIPE_EASE }}
        className="flex flex-col items-center gap-3"
      >
        <ParaSightMonogram inverted size={44} />
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45">
          PARASIGHT OPTICS
        </span>
      </motion.div>
    </motion.div>
  );
}
