import type { ReactElement } from 'react';
import type { Level } from '@/services/level';

export type MeterTone = 'cpu' | 'memory';

interface MeterProps {
  label: string;
  /** Share of the full scale, from 0 to 1. */
  value: number;
  tone?: MeterTone;
  level?: Level;
  className?: string;
}

const TONE_CLASSES: Record<MeterTone | Exclude<Level, 'normal'>, string> = {
  cpu: 'text-cpu',
  memory: 'text-memory',
  warning: 'text-warning',
  critical: 'text-critical',
};

export function Meter({ label, value, tone = 'cpu', level = 'normal', className = 'h-1.5' }: MeterProps): ReactElement {
  const percent = Math.max(0, Math.min(100, Math.round(value * 100)));

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={`overflow-hidden rounded-full bg-current/18 ${TONE_CLASSES[level === 'normal' ? tone : level]} ${className}`}
    >
      <div className="h-full rounded-full bg-current transition-[width] duration-300" style={{ width: `${percent}%` }} />
    </div>
  );
}
