import { AnimatePresence, motion } from 'motion/react';

const EASE_SHUTTER = [0.65, 0, 0.35, 1];
const EASE_OPEN = [0.16, 1, 0.3, 1];
const BLADE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export default function IrisApertureTransition({ state }) {
  const isActive = Boolean(state?.active);
  const isClosing = state?.phase === 'closing';

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          key="iris-shutter"
          aria-hidden="true"
          initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 1 }}
          animate={
            isClosing
              ? { clipPath: 'circle(115% at 50% 50%)', opacity: 1 }
              : { clipPath: 'circle(115% at 50% 50%)', opacity: 0 }
          }
          exit={{ opacity: 0 }}
          transition={
            isClosing
              ? { duration: 0.24, ease: EASE_SHUTTER }
              : { duration: 0.28, ease: EASE_OPEN }
          }
          style={{ willChange: 'clip-path, opacity' }}
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-[#050607]"
        >
          {/* Rotating 8-Blade Optical Diaphragm Reticle */}
          <motion.div
            initial={{ scale: 0.72, rotate: -32, opacity: 0.35 }}
            animate={
              isClosing
                ? { scale: 1, rotate: 0, opacity: 1 }
                : { scale: 1.24, rotate: 28, opacity: 0 }
            }
            transition={
              isClosing
                ? { duration: 0.24, ease: EASE_SHUTTER }
                : { duration: 0.28, ease: EASE_OPEN }
            }
            className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64"
          >
            <svg viewBox="0 0 240 240" fill="none" className="h-full w-full">
              <circle cx="120" cy="120" r="112" stroke="rgba(250,250,248,0.18)" strokeWidth="1" />
              <circle cx="120" cy="120" r="78" stroke="rgba(250,250,248,0.34)" strokeWidth="1" />
              <circle
                cx="120"
                cy="120"
                r="42"
                stroke="rgba(250,250,248,0.16)"
                strokeWidth="0.9"
                strokeDasharray="3 5"
              />
              {BLADE_ANGLES.map((deg) => (
                <line
                  key={deg}
                  x1="120"
                  y1="14"
                  x2="162"
                  y2="82"
                  stroke="rgba(250,250,248,0.22)"
                  strokeWidth="0.95"
                  transform={`rotate(${deg} 120 120)`}
                />
              ))}
              <circle cx="120" cy="120" r="3" fill="#E11D48" />
            </svg>

            <span className="absolute -bottom-8 whitespace-nowrap font-mono text-[10px] tracking-[0.22em] text-[#9096A0]">
              {state?.label || 'KALIBRASI LENSA'}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
