import type { ReactElement } from 'react';
import { LevelValue } from '@/components/atoms/LevelValue';
import { Meter } from '@/components/atoms/Meter';
import { Panel } from '@/components/atoms/Panel';
import { EmptyState } from '@/components/molecules/EmptyState';
import { formatBytes, formatPercent } from '@/services/format';
import { getUsageLevel } from '@/services/level';
import type { DiskSnapshot } from '@/types/system';

interface DisksPanelProps {
  disks: DiskSnapshot[];
}

export function DisksPanel({ disks }: DisksPanelProps): ReactElement {
  return (
    <Panel title="Disks">
      {disks.length > 0 ? (
        <ul className="space-y-2">
          {disks.map((disk) => {
            const level = getUsageLevel(disk.usage);
            return (
              <li key={`${disk.device}-${disk.mount}`} title={[disk.deviceLabel, disk.deviceDetails].filter(Boolean).join('\n')}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium text-ink">{disk.mount}</span>
                  <LevelValue value={formatPercent(disk.usage)} level={level} />
                </div>
                <Meter label={`${disk.mount} usage`} value={disk.usage} tone="memory" level={level} className="my-0.5 h-1.5" />
                <div className="flex justify-between gap-3 text-xs text-ink-dim">
                  <span className="shrink-0">
                    <span className="text-ink-muted">{formatBytes(disk.total - disk.used)} free</span> of {formatBytes(disk.total)}
                  </span>
                  <span className="truncate">{disk.deviceLabel}</span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <EmptyState message="No mounted disks found." snapInterface="mount-observe" />}
    </Panel>
  );
}
