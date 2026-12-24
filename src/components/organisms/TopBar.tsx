import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import type { SegmentedOption } from '@/components/molecules/SegmentedControl';
import { useI18n } from '@/i18n/I18nProvider';
import type { Language, SystemSnapshot, ThemeSource } from '@/types/system';

const REFRESH_INTERVALS = [1000, 2000, 5000, 10000];

// Each language is named in itself, so it can be found from any other one.
const LANGUAGE_OPTIONS: ReadonlyArray<SegmentedOption<Language>> = [
  { value: 'en', label: 'EN', title: 'English' },
  { value: 'uk', label: 'УКР', title: 'Українська' },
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
  const { t, format } = useI18n();

  if (!snapshot) {
    return null;
  }

  const time = format.time(snapshot.timestamp);
  if (isPaused) {
    return <span className="text-warning-ink">{t.topBar.pausedAt(time)}</span>;
  }

  if (hasError) {
    return (
      <span role="alert" className="inline-flex items-center gap-1 text-critical-ink">
        <Icon name="warning" className="size-3.5" />
        {t.topBar.failedAt(time)}
      </span>
    );
  }

  return <span className="text-ink-dim">{t.topBar.updated(time)}</span>;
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
  const { language, t, format, changeLanguage } = useI18n();

  const refreshOptions = REFRESH_INTERVALS.map((value) => ({ value, label: format.duration(value) }));
  const themeOptions: Array<SegmentedOption<ThemeSource>> = [
    { value: 'system', label: t.topBar.systemTheme, icon: 'system' },
    { value: 'light', label: t.topBar.lightTheme, icon: 'light' },
    { value: 'dark', label: t.topBar.darkTheme, icon: 'dark' },
  ];

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="flex min-w-0 items-baseline gap-3">
        <h1 className="truncate text-lg font-semibold text-ink">{snapshot?.hostname ?? 'System Glancer'}</h1>
        {snapshot ? (
          <p className="truncate text-xs text-ink-dim">
            {snapshot.kernel} · {snapshot.platform.split(' ').pop()} · {t.topBar.up(format.uptime(snapshot.load.uptime))}
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-1 text-xs tabular-nums">
          <UpdateStatus snapshot={snapshot} hasError={hasError} isPaused={isPaused} />
        </span>
        <button
          type="button"
          title={isPaused ? t.topBar.resumeHint : t.topBar.pauseHint}
          className="inline-flex h-8 min-w-28 items-center justify-center gap-1.5 rounded-lg border border-line bg-panel text-xs font-medium text-ink hover:bg-raised"
          onClick={onTogglePaused}
        >
          <Icon name={isPaused ? 'play' : 'pause'} className="size-3.5" />
          {isPaused ? t.topBar.resume : t.topBar.pause}
        </button>
        <SegmentedControl legend={t.topBar.refreshInterval} name="refresh" options={refreshOptions} value={refreshInterval} onChange={onRefreshIntervalChange} />
        <SegmentedControl legend={t.topBar.theme} name="theme" options={themeOptions} value={theme} onChange={onThemeChange} />
        <SegmentedControl legend={t.topBar.language} name="language" options={LANGUAGE_OPTIONS} value={language} onChange={changeLanguage} />
      </div>
    </header>
  );
}
