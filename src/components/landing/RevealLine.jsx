import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export default function RevealLine({
  children,
  delay = 0,
  immediate = false,
  className = '',
}) {
  const reduced = useReducedMotion();
  const outerRef = useRef(null);
  const inView = useInView(outerRef, { once: true, amount: 0.1 });

  if (reduced) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  const visible = immediate || inView;

  return (
    <span ref={outerRef} className={`block overflow-hidden py-1 ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '105%', opacity: 0.01 }}
        animate={visible ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0.01 }}
        transition={{ duration: 0.56, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}
