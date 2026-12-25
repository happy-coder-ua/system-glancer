import { useCallback, useEffect, useState } from 'react';
import type { NetworkSnapshot, SystemSnapshot } from '@/types/system';

const REFRESH_INTERVAL_KEY = 'refresh_interval_ms';
const DEFAULT_REFRESH_INTERVAL = 2000;
const MAX_REFRESH_INTERVAL = 10000;

/** Charts always span this many refreshes, whatever the refresh interval is. */
export const CHART_SAMPLES = 60;
const HISTORY_RETENTION = CHART_SAMPLES * MAX_REFRESH_INTERVAL;

export interface HistorySample {
  time: number;
  cpu: number;
  memory: number;
  download: number;
  upload: number;
}

export interface SystemMonitor {
  snapshot: SystemSnapshot | null;
  history: HistorySample[];
  hasError: boolean;
  isPaused: boolean;
  refreshInterval: number;
  togglePaused: () => void;
  changeRefreshInterval: (value: number) => void;
}

/** Sums traffic over real interfaces; loopback never leaves the machine. */
export function getNetworkTotals(networks: NetworkSnapshot[]): { download: number; upload: number } {
  return networks
    .filter((network) => network.name !== 'lo')
    .reduce((totals, network) => ({
      download: totals.download + network.rxBytesPerSecond,
      upload: totals.upload + network.txBytesPerSecond,
    }), { download: 0, upload: 0 });
}

function toHistorySample(snapshot: SystemSnapshot): HistorySample {
  return {
    time: snapshot.timestamp,
    cpu: snapshot.cpu.overall,
    memory: snapshot.memory.total > 0 ? snapshot.memory.used / snapshot.memory.total : 0,
    ...getNetworkTotals(snapshot.networks),
  };
}

export function useSystemMonitor(): SystemMonitor {
  const [snapshot, setSnapshot] = useState<SystemSnapshot | null>(null);
  const [history, setHistory] = useState<HistorySample[]>([]);
  const [hasError, setHasError] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  // Null until the stored preference is read, so polling starts only once.
  const [refreshInterval, setRefreshInterval] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;

    window.electronAPI.storeGet(REFRESH_INTERVAL_KEY)
      .catch(() => null)
      .then((value) => {
        if (mounted) {
          const isValid = typeof value === 'number' && value >= 1000 && value <= MAX_REFRESH_INTERVAL;
          setRefreshInterval(isValid ? value : DEFAULT_REFRESH_INTERVAL);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (refreshInterval === null || isPaused) {
      return undefined;
    }

    let cancelled = false;
    let timerId: number | null = null;

    const loadSnapshot = async (): Promise<void> => {
      const startedAt = performance.now();
      try {
        const nextSnapshot = await window.electronAPI.getSystemSnapshot();
        if (!cancelled) {
          const sample = toHistorySample(nextSnapshot);
          setSnapshot(nextSnapshot);
          setHasError(false);
          setHistory((current) => [
            // Samples from the future appear when the system clock is set back.
            ...current.filter(({ time }) => time > sample.time - HISTORY_RETENTION && time < sample.time),
            sample,
          ]);
        }
      } catch {
        if (!cancelled) {
          setHasError(true);
        }
      } finally {
        if (!cancelled) {
          const elapsed = performance.now() - startedAt;
          timerId = window.setTimeout(() => {
            void loadSnapshot();
          }, Math.max(0, refreshInterval - elapsed));
        }
      }
    };

    void loadSnapshot();

    return () => {
      cancelled = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [refreshInterval, isPaused]);

  const togglePaused = useCallback(() => {
    setIsPaused((current) => !current);
  }, []);

  const changeRefreshInterval = useCallback((value: number) => {
    setRefreshInterval(value);
    window.electronAPI.storeSet(REFRESH_INTERVAL_KEY, value).catch(() => undefined);
  }, []);

  return {
    snapshot,
    history,
    hasError,
    isPaused,
    refreshInterval: refreshInterval ?? DEFAULT_REFRESH_INTERVAL,
    togglePaused,
    changeRefreshInterval,
  };
}
