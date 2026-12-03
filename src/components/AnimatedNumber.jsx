import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export default function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  decimalSeparator = '.',
  duration = 0.36,
  className = '',
}) {
  const numericTarget = Number.isFinite(Number(value)) ? Number(value) : 0;
  const reduced = useReducedMotion();
  const prevRef = useRef(0);
  const [display, setDisplay] = useState(() => (reduced ? numericTarget : 0));

  useEffect(() => {
    if (reduced) {
      prevRef.current = numericTarget;
      setDisplay(numericTarget);
      return;
    }

    const from = prevRef.current;
    prevRef.current = numericTarget;

    if (from === numericTarget) {
      setDisplay(numericTarget);
      return;
    }

    const controls = animate(from, numericTarget, {
      duration,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(latest),
      onComplete: () => setDisplay(numericTarget),
    });

    return () => controls.stop();
  }, [numericTarget, duration, reduced]);

  const rawFormatted =
    decimals > 0
      ? Number(display).toFixed(decimals)
      : String(Math.round(display));
  const formatted =
    decimalSeparator !== '.' ? rawFormatted.replace('.', decimalSeparator) : rawFormatted;

  return (
    <span className={`tabular-metric ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
