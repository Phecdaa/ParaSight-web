import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

const MAX_PULL = 6;

export default function MagneticButton({
  children,
  className = '',
  type = 'button',
  onClick,
  disabled = false,
  ...rest
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 360, damping: 24, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 360, damping: 24, mass: 0.35 });

  const handleMove = (e) => {
    if (reduced || disabled || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    x.set(dx * MAX_PULL);
    y.set(dy * MAX_PULL);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={reduced ? undefined : { x: sx, y: sy }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
