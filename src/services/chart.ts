export const CHART_WIDTH = 1000;
export const CHART_HEIGHT = 100;
const CHART_INSET = 2;

export interface ChartScale {
  start: number;
  end: number;
  max: number;
}

export function scaleX(time: number, scale: ChartScale): number {
  return ((time - scale.start) / (scale.end - scale.start)) * CHART_WIDTH;
}

function scaleY(value: number, scale: ChartScale): number {
  const ratio = Math.max(0, Math.min(1, value / scale.max));
  return CHART_HEIGHT - CHART_INSET - ratio * (CHART_HEIGHT - CHART_INSET * 2);
}

/**
 * Draws each sample as a flat step over the interval it was measured in.
 * CPU and network values are averages since the previous sample, so a slope
 * between two points would show readings that were never taken.
 */
export function buildStepPath(times: number[], values: number[], scale: ChartScale): string {
  if (times.length < 2) {
    return '';
  }

  const commands = [`M${scaleX(times[0], scale).toFixed(1)},${scaleY(values[1], scale).toFixed(1)}`];
  for (let index = 1; index < times.length; index += 1) {
    commands.push(`V${scaleY(values[index], scale).toFixed(1)}`, `H${scaleX(times[index], scale).toFixed(1)}`);
  }

  return commands.join('');
}

export function buildAreaPath(times: number[], values: number[], scale: ChartScale): string {
  const line = buildStepPath(times, values, scale);
  return line ? `${line}V${CHART_HEIGHT}H${scaleX(times[0], scale).toFixed(1)}Z` : '';
}

/** Returns the index of the sample whose interval contains the given time, or -1. */
export function findSampleAt(times: number[], time: number): number {
  if (times.length < 2 || time < times[0]) {
    return -1;
  }

  return times.findIndex((sampleTime, index) => index > 0 && time <= sampleTime);
}

/** Rounds a byte rate up to 1, 2, 5, 10, 20, 50, 100, 200 or 500 of its unit. */
export function getNiceByteMax(value: number): number {
  let unit = 1024;
  while (value > unit * 500) {
    unit *= 1024;
  }

  const steps = [10, 20, 50, 100, 200, 500];
  const fineSteps = unit === 1024 ? steps : [1, 2, 5, ...steps];
  return unit * (fineSteps.find((step) => value <= step * unit) ?? 500);
}
