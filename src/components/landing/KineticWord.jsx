import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export default function KineticWord({
  text,
  immediate = false,
  className = '',
  delay = 0,
}) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });

  if (reduced) {
    return (
      <span ref={ref} className={className}>
        {text}
      </span>
    );
  }

  const visible = immediate || inView;
  const chars = Array.from(text);

  return (
    <span ref={ref} aria-label={text} className={className}>
      {chars.map((char, idx) => (
        <span
          key={`${idx}-${char}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '110%' }}
            animate={visible ? { y: '0%' } : { y: '110%' }}
            transition={{
              duration: 0.7,
              delay: delay + idx * 0.035,
              ease: EASE_OUT_EXPO,
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
