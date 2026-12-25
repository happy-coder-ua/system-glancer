const MIN_WINDOW_MS = 250;
const SECTOR_BYTES = 512;
// USER_HZ, the unit of CPU time in /proc, is 100 on every architecture Electron supports.
const TICKS_PER_SECOND = 100;

export interface DiskCounters {
  readBytes: number;
  writtenBytes: number;
}

export interface ProcessStat {
  name: string;
  /** CPU time used so far. */
  ticks: number;
  /** Distinguishes a process from a later one that reuses its PID. */
  startTime: string;
}

export type RateMeter = (counters: Map<string, number>, now: number) => Map<string, number>;

/** Creates a function that turns ever-growing counters into per-second rates between calls. */
export function createRateMeter(): RateMeter {
  let previousCounters: Map<string, number> | null = null;
  let previousTime = 0;
  let rates = new Map<string, number>();

  return (counters, now) => {
    const elapsed = now - previousTime;
    // Changing the refresh interval polls again at once; so short a window gives only noise.
    if (previousCounters && elapsed < MIN_WINDOW_MS) {
      return rates;
    }

    const baseline = previousCounters;
    rates = new Map([...counters].map(([key, value]) => {
      if (!baseline) {
        return [key, 0];
      }

      // A counter that was not there before started from zero within this window.
      const delta = Math.max(0, value - (baseline.get(key) ?? 0));
      return [key, (delta * 1000) / elapsed];
    }));
    previousCounters = counters;
    previousTime = now;
    return rates;
  };
}

/** Parses /proc/<pid>/stat. */
export function parseProcessStat(stat: string): ProcessStat | null {
  // The process name is in parentheses and may itself contain spaces and parentheses.
  const nameEnd = stat.lastIndexOf(')');
  // The kernel cuts names at 15 bytes, which can leave half a character at the end.
  const name = stat.slice(stat.indexOf('(') + 1, nameEnd).replace(/\uFFFD+$/, '');
  const fields = stat.slice(nameEnd + 2).split(' ');
  const ticks = Number(fields[11]) + Number(fields[12]);
  const startTime = fields[19];

  return Number.isFinite(ticks) && startTime ? { name, ticks, startTime } : null;
}

export function ticksToCpuPercent(ticksPerSecond: number): number {
  return Math.round((ticksPerSecond / TICKS_PER_SECOND) * 1000) / 10;
}

/** Parses /proc/diskstats into counters by kernel device name, such as "nvme0n1p2" or "dm-0". */
export function parseDiskStats(diskStats: string): Map<string, DiskCounters> {
  const counters = new Map<string, DiskCounters>();

  for (const line of diskStats.split('\n')) {
    const fields = line.trim().split(/\s+/);
    if (fields.length >= 10) {
      counters.set(fields[2], {
        readBytes: Number(fields[5]) * SECTOR_BYTES,
        writtenBytes: Number(fields[9]) * SECTOR_BYTES,
      });
    }
  }

  return counters;
}
