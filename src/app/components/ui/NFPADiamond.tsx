// ═══════════════════════════════════════════════
// BioPunk IMS — NFPA 704 Diamond Component
// ═══════════════════════════════════════════════

import { cn } from '@app/lib/utils';

export interface NFPADiamondProps {
  /** Health hazard rating (0-4) — Blue */
  health: number;
  /** Flammability rating (0-4) — Red */
  flammability: number;
  /** Instability/reactivity rating (0-4) — Yellow */
  instability: number;
  /** Special notice (W, OX, SA, etc.) — White */
  special?: string | null;
  /** Component size in pixels (default: 120) */
  size?: number;
  className?: string;
}

export function NFPADiamond({
  health,
  flammability,
  instability,
  special,
  size = 120,
  className,
}: NFPADiamondProps) {
  const half = size / 2;
  const textSize = size * 0.22;
  const specialTextSize = size * 0.14;
  const offset = half * 0.55;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn('flex-shrink-0', className)}
      role="img"
      aria-label={`NFPA 704: Health ${health}, Flammability ${flammability}, Instability ${instability}${special ? `, Special: ${special}` : ''}`}
    >
      {/* Background diamond outline */}
      <polygon
        points={`${half},2 ${size - 2},${half} ${half},${size - 2} 2,${half}`}
        fill="none"
        stroke="rgba(0, 40, 20, 0.15)"
        strokeWidth="1.5"
      />

      {/* Top — Flammability (Red) */}
      <polygon
        points={`${half},2 ${size - 2},${half} ${half},${half} 2,${half}`}
        fill="#DC2626"
        opacity="0.9"
      />

      {/* Left — Health (Blue) */}
      <polygon
        points={`2,${half} ${half},${half} ${half},${size - 2}`}
        fill="#2563EB"
        opacity="0.9"
      />

      {/* Right — Instability (Yellow) */}
      <polygon
        points={`${size - 2},${half} ${half},${half} ${half},${size - 2}`}
        fill="#EAB308"
        opacity="0.9"
      />

      {/* Bottom center — Special (White) */}
      {special && (
        <polygon
          points={`${half - offset * 0.7},${half} ${half},${half - offset * 0.7} ${half + offset * 0.7},${half} ${half},${half + offset * 0.7}`}
          fill="white"
          opacity="0.0"
        />
      )}

      {/* Dividing lines */}
      <line
        x1={half} y1={2} x2={half} y2={size - 2}
        stroke="rgba(0,0,0,0.25)" strokeWidth="0.5"
      />
      <line
        x1={2} y1={half} x2={size - 2} y2={half}
        stroke="rgba(0,0,0,0.25)" strokeWidth="0.5"
      />

      {/* Flammability number (top) */}
      <text
        x={half}
        y={half - offset + textSize * 0.35}
        textAnchor="middle"
        fontSize={textSize}
        fontWeight="bold"
        fill="white"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {flammability}
      </text>

      {/* Health number (left) */}
      <text
        x={half - offset}
        y={half + textSize * 0.35}
        textAnchor="middle"
        fontSize={textSize}
        fontWeight="bold"
        fill="white"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {health}
      </text>

      {/* Instability number (right) */}
      <text
        x={half + offset}
        y={half + textSize * 0.35}
        textAnchor="middle"
        fontSize={textSize}
        fontWeight="bold"
        fill="white"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {instability}
      </text>

      {/* Special text (bottom center) */}
      {special && (
        <text
          x={half}
          y={half + offset + specialTextSize * 0.35}
          textAnchor="middle"
          fontSize={specialTextSize}
          fontWeight="bold"
          fill="white"
          fontFamily="Inter, system-ui, sans-serif"
        >
          {special}
        </text>
      )}

      {/* Subtle green border overlay */}
      <polygon
        points={`${half},2 ${size - 2},${half} ${half},${size - 2} 2,${half}`}
        fill="none"
        stroke="rgba(45, 122, 79, 0.3)"
        strokeWidth="2"
      />
    </svg>
  );
}
