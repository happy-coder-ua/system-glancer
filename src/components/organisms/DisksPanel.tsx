import type { ReactElement } from 'react';
import { LevelValue } from '@/components/atoms/LevelValue';
import { Meter } from '@/components/atoms/Meter';
import { Panel } from '@/components/atoms/Panel';
import { EmptyState } from '@/components/molecules/EmptyState';
import { useI18n } from '@/i18n/I18nProvider';
import { getUsageLevel } from '@/services/level';
import type { DiskSnapshot } from '@/types/system';

interface DisksPanelProps {
  disks: DiskSnapshot[];
}

function DiskRate({ label, value }: { label: string; value: number | null }): ReactElement | null {
  const { format } = useI18n();

  if (value === null) {
    return null;
  }

  return (
    <span>
      {label} <span className={value > 0 ? 'text-ink-muted' : undefined}>{format.ratePerSecond(value)}</span>
    </span>
  );
}

export function DisksPanel({ disks }: DisksPanelProps): ReactElement {
  const { t, format } = useI18n();

  return (
    <Panel title={t.disks.title}>
      {disks.length > 0 ? (
        <ul className="space-y-2">
          {disks.map((disk) => {
            const level = disk.isReadOnly ? 'normal' : getUsageLevel(disk.usage);
            return (
              <li key={`${disk.device}-${disk.mount}`} title={[disk.deviceLabel, disk.deviceDetails].filter(Boolean).join('\n')}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="max-w-60 shrink-0 truncate font-medium text-ink">{disk.mount}</span>
                    <span className="truncate text-xs text-ink-dim">{disk.deviceLabel}</span>
                  </span>
                  <LevelValue value={format.percent(disk.usage)} level={level} />
                </div>
                <Meter label={t.disks.usage(disk.mount)} value={disk.usage} tone="memory" level={level} className="my-0.5 h-1.5" />
                <div className="flex flex-wrap justify-between gap-x-3 text-xs text-ink-dim tabular-nums">
                  <span>
                    <span className="text-ink-muted">{t.disks.free(format.bytes(disk.total - disk.used))}</span>{' '}
                    {t.ofTotal(format.bytes(disk.total))}
                  </span>
                  <span className="flex gap-x-2.5">
                    <DiskRate label={t.disks.read} value={disk.readBytesPerSecond} />
                    <DiskRate label={t.disks.write} value={disk.writeBytesPerSecond} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <EmptyState message={t.disks.empty} snapInterface="mount-observe" />}
    </Panel>
  );
}
