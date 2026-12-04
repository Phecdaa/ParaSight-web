import { motion } from 'motion/react';

const WIPE_EASE = [0.16, 1, 0.3, 1];

export default function ViewTransitionWipe({ phase }) {
  if (phase === 'idle') return null;

  const isCovering = phase === 'covering';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleY: 0 }}
      animate={{ scaleY: isCovering ? 1 : 0 }}
      transition={{ duration: 0.2, ease: WIPE_EASE }}
      style={{
        transformOrigin: isCovering ? 'bottom' : 'top',
        willChange: 'transform',
      }}
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0C0E]"
    >
      <motion.svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        animate={{ opacity: isCovering ? 1 : 0, scale: isCovering ? 1 : 0.9 }}
        transition={{ duration: 0.16, ease: WIPE_EASE }}
      >
        <circle cx="24" cy="24" r="21" stroke="#F5F5F2" strokeWidth="2.2" />
        <circle cx="24" cy="24" r="8.5" fill="#B3245F" />
      </motion.svg>
    </motion.div>
  );
}
