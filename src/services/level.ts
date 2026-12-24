export type Level = 'normal' | 'warning' | 'critical';

export function getLevel(value: number, warningAt: number, criticalAt: number): Level {
  if (value >= criticalAt) {
    return 'critical';
  }

  return value >= warningAt ? 'warning' : 'normal';
}

export function getUsageLevel(usage: number): Level {
  return getLevel(usage, 0.85, 0.95);
}
