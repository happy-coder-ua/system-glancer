import { describe, expect, it } from 'vitest';
import { createRateMeter, parseDiskStats, parseProcessStat, ticksToCpuPercent } from './rates';

describe('createRateMeter', () => {
  it('reports per-second rates between readings', () => {
    const measure = createRateMeter();
    expect(measure(new Map([['a', 500]]), 0).get('a')).toBe(0);
    expect(measure(new Map([['a', 900]]), 2000).get('a')).toBe(200);
  });

  it('counts everything a newcomer did within the window', () => {
    const measure = createRateMeter();
    measure(new Map([['a', 500]]), 0);
    expect(measure(new Map([['a', 500], ['b', 30]]), 1000).get('b')).toBe(30);
  });

  it('keeps the last rates when polled again too soon', () => {
    const measure = createRateMeter();
    measure(new Map([['a', 0]]), 0);
    measure(new Map([['a', 100]]), 1000);
    expect(measure(new Map([['a', 101]]), 1010).get('a')).toBe(100);
    expect(measure(new Map([['a', 300]]), 2000).get('a')).toBe(200);
  });

  it('never reports a negative rate', () => {
    const measure = createRateMeter();
    measure(new Map([['a', 500]]), 0);
    expect(measure(new Map([['a', 10]]), 1000).get('a')).toBe(0);
  });
});

describe('procfs parsing', () => {
  it('reads CPU time from a process whose name contains spaces and parentheses', () => {
    const stat = '4242 (Web (Co) 1) S 1 4242 4242 0 -1 4194560 100 0 0 0 250 50 0 0 20 0 1 0 98765 1000 10';
    expect(parseProcessStat(stat)).toEqual({ name: 'Web (Co) 1', ticks: 300, startTime: '98765' });
    expect(parseProcessStat('')).toBeNull();
  });

  it('drops the half of a character left where the kernel cut a name', () => {
    const stat = Buffer.concat([
      Buffer.from('7 ('),
      Buffer.from('Ланцюжковий').subarray(0, 15),
      Buffer.from(') S 1 7 7 0 -1 4194560 100 0 0 0 1 2 0 0 20 0 1 0 55 1000 10'),
    ]).toString('utf-8');
    expect(parseProcessStat(stat)?.name).toBe('Ланцюжк');
  });

  it('converts ticks to a share of one core', () => {
    expect(ticksToCpuPercent(100)).toBe(100);
    expect(ticksToCpuPercent(12.34)).toBe(12.3);
  });

  it('converts sectors to bytes', () => {
    const stats = parseDiskStats(' 259       2 nvme0n1p2 10 0 2048 5 20 0 4096 9 0 7 14\n');
    expect(stats.get('nvme0n1p2')).toEqual({ readBytes: 1048576, writtenBytes: 2097152 });
  });
});
