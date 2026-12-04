import { motion, useReducedMotion, useScroll } from 'motion/react';

export default function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress, transformOrigin: 'left' }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-[#0B0C0E]"
    />
  );
}
