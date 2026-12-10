/**
 * Bespoke architectural optical monogram for ParaSight.
 * Precision-milled negative-space P/S monolith with a circular ocular aperture
 * and Giemsa crimson focal core — engineered to read crisply from 16px to 64px.
 */
export function ParaSightMonogram({ inverted = false, size = 28, className = '' }) {
  const fg = inverted ? '#F5F5F2' : '#0B0C0E';
  const accent = '#B3245F';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Precision architectural outer hairline frame with chamfered corners */}
      <path
        d="M6 1.5H26L30.5 6V26L26 30.5H6L1.5 26V6L6 1.5Z"
        stroke={fg}
        strokeWidth="1.25"
        strokeOpacity="0.28"
      />
      {/* Solid architectural 'P' optical monolith with circular aperture cutout (evenodd) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 6H18.4C22.45 6 25.2 8.55 25.2 12.6C25.2 16.65 22.45 19.2 18.4 19.2H11.8V26H7V6ZM17.6 15.1C19.15 15.1 20.3 14.05 20.3 12.6C20.3 11.15 19.15 10.1 17.6 10.1H11.8V15.1H17.6Z"
        fill={fg}
      />
      {/* Giemsa crimson optical focal core centered in the P aperture */}
      <circle cx="17.2" cy="12.6" r="1.65" fill={accent} />
      {/* Precision diagonal optical register bar (lower-right S-slit) */}
      <path d="M16.2 26L20.4 21.8H25.2L21 26H16.2Z" fill={accent} />
    </svg>
  );
}

export function ParaSightWordmark({ inverted = false, suffix = '', compact = false }) {
  return (
    <span
      className={`inline-flex items-baseline gap-0.5 select-none font-condensed uppercase leading-none ${
        compact ? 'text-[19px]' : 'text-[22px]'
      } tracking-[0.07em] ${inverted ? 'text-porcelain' : 'text-ink'}`}
    >
      <span className="font-bold">PARA</span>
      <span className={inverted ? 'font-semibold text-white/65' : 'font-semibold text-ink/55'}>
        SIGHT
      </span>
      {suffix && (
        <span
          className={`ml-2 font-mono text-[10px] font-medium tracking-[0.16em] ${
            inverted ? 'text-white/45' : 'text-mute'
          }`}
        >
          // {suffix}
        </span>
      )}
    </span>
  );
}
