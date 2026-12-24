import { describe, expect, it } from 'vitest';
import { buildStepPath, findSampleAt, getNiceByteMax } from '@/services/chart';
import { getProcessName, parseElapsedSeconds } from '@/services/processes';
import { readSensor } from '@/services/sensors';

describe('chart', () => {
  it('draws each value flat over the interval that precedes its timestamp', () => {
    const path = buildStepPath([0, 50, 100], [0, 1, 0], { start: 0, end: 100, max: 1 });
    expect(path).toBe('M0.0,2.0V2.0H500.0V98.0H1000.0');
  });

  it('needs two samples to draw an interval', () => {
    expect(buildStepPath([0], [1], { start: 0, end: 100, max: 1 })).toBe('');
  });

  it('finds the sample measured at a given time', () => {
    expect(findSampleAt([10, 20, 30], 5)).toBe(-1);
    expect(findSampleAt([10, 20, 30], 15)).toBe(1);
    expect(findSampleAt([10, 20, 30], 30)).toBe(2);
  });

  it('rounds the byte scale up to a clean number', () => {
    expect(getNiceByteMax(0)).toBe(10 * 1024);
    expect(getNiceByteMax(600 * 1024)).toBe(1024 ** 2);
    expect(getNiceByteMax(3 * 1024 ** 2)).toBe(5 * 1024 ** 2);
  });
});

describe('processes', () => {
  it('strips paths but keeps kernel worker names whole', () => {
    expect(getProcessName('/usr/bin/gnome-shell')).toBe('gnome-shell');
    expect(getProcessName('kworker/0:1-events')).toBe('kworker/0:1-events');
  });

  it('parses every elapsed time format printed by ps', () => {
    expect(parseElapsedSeconds('00:12')).toBe(12);
    expect(parseElapsedSeconds('01:02:03')).toBe(3723);
    expect(parseElapsedSeconds('2-01:00:00')).toBe(176400);
  });
});

describe('sensors', () => {
  it('uses the limits reported by the driver', () => {
    const reading = readSensor({ name: 'Composite', value: '+85.0°C  (high = +82.8°C, crit = +84.8°C)' });
    expect(reading).toMatchObject({ temperature: 85, warningAt: 82.8, criticalAt: 84.8, level: 'critical' });
  });

  it('ignores placeholder limits', () => {
    const reading = readSensor({ name: 'Sensor 1', value: '+39.0°C  (high = +65261.8°C)' });
    expect(reading).toMatchObject({ warningAt: 80, criticalAt: 95, level: 'normal' });
  });
});
