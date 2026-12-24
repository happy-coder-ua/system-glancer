import type { Messages } from '@/i18n/messages';
import { getLevel } from '@/services/level';
import type { Level } from '@/services/level';
import type { SensorSnapshot } from '@/types/system';

const DEFAULT_CRITICAL_TEMPERATURE = 95;
const WARNING_MARGIN = 15;

export interface SensorReading {
  /** Null when the raw value holds no number; `raw` is shown instead. */
  temperature: number | null;
  raw: string;
  warningAt: number;
  criticalAt: number;
  level: Level;
}

function parseLimit(value: string, label: 'high' | 'crit'): number | null {
  const match = value.match(new RegExp(`${label}\\s*=\\s*([-+]?\\d+(?:\\.\\d+)?)°C`, 'i'));
  const limit = match ? Number(match[1]) : Number.NaN;

  // Some drivers report placeholder limits such as 65261.8°C.
  return Number.isFinite(limit) && limit > 0 && limit <= 150 ? limit : null;
}

function parseTemperature(value: string): number | null {
  const match = value.match(/[-+]?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

export function formatSensorName(name: string, messages: Messages['sensors']): string {
  const trimmed = name.trim();

  const coreMatch = trimmed.match(/^Core\s+(\d+)$/i);
  if (coreMatch) {
    return messages.cpuCore(Number(coreMatch[1]) + 1);
  }

  const sensorMatch = trimmed.match(/^Sensor\s+(\d+)$/i);
  if (sensorMatch) {
    return messages.sensor(sensorMatch[1]);
  }

  if (/^Package\s+id\s+\d+$/i.test(trimmed)) {
    return messages.cpuPackage;
  }

  // The Linux NVMe driver labels the overall drive temperature "Composite".
  if (/^Composite$/i.test(trimmed)) {
    return messages.nvmeDrive;
  }

  return trimmed.replace(/_/g, ' ').replace(/\s+/g, ' ');
}

export function readSensor(sensor: SensorSnapshot): SensorReading {
  const temperature = parseTemperature(sensor.value);
  const high = parseLimit(sensor.value, 'high');
  const criticalAt = parseLimit(sensor.value, 'crit') ?? DEFAULT_CRITICAL_TEMPERATURE;
  const warningAt = high !== null && high < criticalAt ? high : criticalAt - WARNING_MARGIN;

  return {
    temperature,
    raw: sensor.value,
    warningAt,
    criticalAt,
    level: temperature === null ? 'normal' : getLevel(temperature, warningAt, criticalAt),
  };
}
