import { motion, useMotionValue, useTransform } from 'motion/react';

export default function TopographicBackdrop({ scrollYProgress = null }) {
  const fallback = useMotionValue(0);
  const activeProgress = scrollYProgress ?? fallback;
  const scale = useTransform(activeProgress, [0, 1], [1, 1.18]);
  const rotate = useTransform(activeProgress, [0, 1], [0, 8]);
  const ringOpacity = useTransform(activeProgress, [0, 0.5, 1], [0.95, 1, 0.65]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ scale, rotate, opacity: ringOpacity }}
      className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 900"
        fill="none"
        className="h-[115%] w-[115%] min-w-[900px] max-w-none select-none"
      >
        {/* Outer architectural topographic contour lines */}
        <path
          d="M600 72C840 70 1075 188 1096 426C1116 664 912 830 612 836C312 842 108 692 106 446C104 200 360 74 600 72Z"
          stroke="rgba(11, 12, 14, 0.06)"
          strokeWidth="1.2"
        />
        <path
          d="M602 126C806 122 996 226 1014 432C1032 638 860 778 608 784C356 790 184 654 186 442C188 230 398 130 602 126Z"
          stroke="rgba(11, 12, 14, 0.07)"
          strokeWidth="1.15"
        />
        <path
          d="M598 184C768 182 924 268 938 438C952 608 806 726 604 730C402 734 256 618 260 440C264 262 428 186 598 184Z"
          stroke="rgba(11, 12, 14, 0.07)"
          strokeWidth="1.1"
        />
        <path
          d="M604 242C738 242 856 308 862 444C868 580 752 674 600 676C448 678 334 584 338 442C342 300 470 242 604 242Z"
          stroke="rgba(11, 12, 14, 0.065)"
          strokeWidth="1.05"
        />
        <path
          d="M596 296C696 294 788 346 792 448C796 550 704 622 598 622C492 622 406 552 410 446C414 340 496 298 596 296Z"
          stroke="rgba(179, 36, 95, 0.12)"
          strokeWidth="1.15"
          strokeDasharray="6 6"
        />
        <path
          d="M602 346C666 346 724 382 726 448C728 514 670 564 600 564C530 564 474 516 476 448C478 380 538 346 602 346Z"
          stroke="rgba(179, 36, 95, 0.14)"
          strokeWidth="1"
        />

        {/* Optical calibration reticle & micro-ticks */}
        <line x1="72" y1="450" x2="260" y2="450" stroke="rgba(11, 12, 14, 0.07)" strokeWidth="1" />
        <line x1="940" y1="450" x2="1128" y2="450" stroke="rgba(11, 12, 14, 0.07)" strokeWidth="1" />
        <line x1="600" y1="40" x2="600" y2="140" stroke="rgba(11, 12, 14, 0.07)" strokeWidth="1" />
        <line x1="600" y1="760" x2="600" y2="860" stroke="rgba(11, 12, 14, 0.07)" strokeWidth="1" />

        {/* Subtle degree calibration marks */}
        <circle cx="600" cy="450" r="370" stroke="rgba(11, 12, 14, 0.04)" strokeWidth="1" strokeDasharray="2 14" />
        <circle cx="240" cy="230" r="3" fill="rgba(179, 36, 95, 0.2)" />
        <circle cx="968" cy="656" r="3.5" fill="rgba(179, 36, 95, 0.18)" />
        <circle cx="930" cy="210" r="2.5" fill="rgba(11, 12, 14, 0.14)" />
        <circle cx="280" cy="680" r="2.5" fill="rgba(11, 12, 14, 0.12)" />
      </svg>
    </motion.div>
  );
}
