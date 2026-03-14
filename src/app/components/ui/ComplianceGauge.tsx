// ═══════════════════════════════════════════════
// BioPunk IMS — ComplianceGauge Component
// ═══════════════════════════════════════════════

import { cn } from '@app/lib/utils';

export interface ComplianceGaugeProps {
  /** Compliance score from 0 to 100 */
  score: number;
  /** Label text below the gauge */
  label?: string;
  /** Size in pixels (default: 140) */
  size?: number;
  className?: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#16A34A'; // leaf green
  if (score >= 50) return '#CA8A04'; // warm amber
  return '#DC2626';                  // red
}

function getTrackColor(): string {
  return 'rgba(0, 40, 20, 0.08)';
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Poor';
}

export function ComplianceGauge({
  score,
  label = 'Compliance',
  size = 140,
  className,
}: ComplianceGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const color = getScoreColor(clampedScore);
  const scoreLabel = getScoreLabel(clampedScore);

  // SVG arc math
  const center = size / 2;
  const strokeWidth = size * 0.08;
  const ringWidth = size * 0.03;
  const radius = center - strokeWidth - ringWidth - 2;
  const circumference = 2 * Math.PI * radius;

  // 270-degree arc opening at the bottom
  const arcLength = circumference * 0.75;
  const filledLength = arcLength * (clampedScore / 100);
  const emptyLength = arcLength - filledLength;

  const rotation = 135;

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Subtle outer ring */}
          <circle
            cx={center}
            cy={center}
            r={radius + strokeWidth / 2 + ringWidth / 2 + 1}
            fill="none"
            stroke="rgba(45, 122, 79, 0.12)"
            strokeWidth={ringWidth}
          />

          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={getTrackColor()}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference - arcLength}`}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${center} ${center})`}
          />

          {/* Filled arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${filledLength} ${emptyLength + (circumference - arcLength)}`}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${center} ${center})`}
            className="transition-all duration-700 ease-out"
          />

          {/* Subtle glow */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth + 4}
            strokeDasharray={`${filledLength} ${emptyLength + (circumference - arcLength)}`}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${center} ${center})`}
            opacity="0.10"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center text */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ paddingTop: size * 0.05 }}
        >
          <span
            className="font-bold leading-none"
            style={{ fontSize: size * 0.28, color: '#1A2E23' }}
          >
            {clampedScore}
          </span>
          <span
            className="font-medium mt-0.5"
            style={{ fontSize: size * 0.1, color: '#5A6E62' }}
          >
            {scoreLabel}
          </span>
        </div>
      </div>

      {/* Label */}
      <span
        className="text-xs font-medium uppercase tracking-wide"
        style={{ color: '#5A6E62' }}
      >
        {label}
      </span>
    </div>
  );
}
