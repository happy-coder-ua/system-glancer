import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import type { SegmentedOption } from '@/components/molecules/SegmentedControl';
import { formatTimestamp } from '@/services/format';
import type { SystemSnapshot, ThemeSource } from '@/types/system';

const REFRESH_OPTIONS: ReadonlyArray<SegmentedOption<number>> = [
  { value: 1000, label: '1s' },
  { value: 2000, label: '2s' },
  { value: 5000, label: '5s' },
  { value: 10000, label: '10s' },
];

const THEME_OPTIONS: ReadonlyArray<SegmentedOption<ThemeSource>> = [
  { value: 'system', label: 'Match system theme', icon: 'system' },
  { value: 'light', label: 'Light theme', icon: 'light' },
  { value: 'dark', label: 'Dark theme', icon: 'dark' },
];

interface TopBarProps {
  snapshot: SystemSnapshot | null;
  hasError: boolean;
  isPaused: boolean;
  refreshInterval: number;
  theme: ThemeSource;
  onTogglePaused: () => void;
  onRefreshIntervalChange: (value: number) => void;
  onThemeChange: (value: ThemeSource) => void;
}

function UpdateStatus({ snapshot, hasError, isPaused }: Pick<TopBarProps, 'snapshot' | 'hasError' | 'isPaused'>): ReactElement | null {
  if (!snapshot) {
    return null;
  }

  const time = formatTimestamp(snapshot.timestamp);
  if (isPaused) {
    return <span className="text-warning-ink">Paused at {time}</span>;
  }

  if (hasError) {
    return (
      <span role="alert" className="inline-flex items-center gap-1 text-critical-ink">
        <Icon name="warning" className="size-3.5" />
        Can’t read metrics, showing {time}
      </span>
    );
  }

  return <span className="text-ink-dim">Updated {time}</span>;
}

export function TopBar({
  snapshot,
  hasError,
  isPaused,
  refreshInterval,
  theme,
  onTogglePaused,
  onRefreshIntervalChange,
  onThemeChange,
}: TopBarProps): ReactElement {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="flex min-w-0 items-baseline gap-3">
        <h1 className="truncate text-lg font-semibold text-ink">{snapshot?.hostname ?? 'System Glancer'}</h1>
        {snapshot ? (
          <p className="truncate text-xs text-ink-dim">
            {snapshot.kernel} · {snapshot.platform.split(' ').pop()} · up {snapshot.load.uptime}
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-1 text-xs tabular-nums">
          <UpdateStatus snapshot={snapshot} hasError={hasError} isPaused={isPaused} />
        </span>
        <button
          type="button"
          title={`${isPaused ? 'Resume' : 'Pause'} updates (P)`}
          className="inline-flex h-8 w-24 items-center justify-center gap-1.5 rounded-lg border border-line bg-panel text-xs font-medium text-ink hover:bg-raised"
          onClick={onTogglePaused}
        >
          <Icon name={isPaused ? 'play' : 'pause'} className="size-3.5" />
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <SegmentedControl legend="Refresh interval" name="refresh" options={REFRESH_OPTIONS} value={refreshInterval} onChange={onRefreshIntervalChange} />
        <SegmentedControl legend="Theme" name="theme" options={THEME_OPTIONS} value={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}
