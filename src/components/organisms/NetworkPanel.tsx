import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import type { IconName } from '@/components/atoms/Icon';
import { Panel } from '@/components/atoms/Panel';
import { HistoryChart } from '@/components/molecules/HistoryChart';
import type { HistorySample } from '@/hooks/useSystemMonitor';
import { getNiceByteMax } from '@/services/chart';
import { formatRatePerSecond } from '@/services/format';

interface NetworkPanelProps {
  history: HistorySample[];
  windowMs: number;
}

function Rate({ label, icon, colorClassName, value }: {
  label: string;
  icon: IconName;
  colorClassName: string;
  value: number;
}): ReactElement {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <Icon name={icon} className={`size-4 ${colorClassName}`} />
      <span className="sr-only">{label}</span>
      <span className="truncate text-2xl leading-9 font-semibold text-ink">{formatRatePerSecond(value)}</span>
    </div>
  );
}

export function NetworkPanel({ history, windowMs }: NetworkPanelProps): ReactElement {
  const latest = history[history.length - 1];
  const visible = history.filter(({ time }) => time > latest.time - windowMs);
  const peak = Math.max(...visible.map(({ download, upload }) => Math.max(download, upload)));

  return (
    <Panel title="Network" aside="Total without loopback">
      <div className="mb-2.5 grid grid-cols-2 gap-4">
        <Rate label="Download" icon="down" colorClassName="text-download" value={latest.download} />
        <Rate label="Upload" icon="up" colorClassName="text-upload" value={latest.upload} />
      </div>
      <HistoryChart
        label="Network traffic"
        times={history.map(({ time }) => time)}
        series={[
          { label: 'Download', tone: 'download', values: history.map(({ download }) => download) },
          { label: 'Upload', tone: 'upload', values: history.map(({ upload }) => upload) },
        ]}
        windowMs={windowMs}
        max={getNiceByteMax(peak)}
        formatValue={formatRatePerSecond}
      />
    </Panel>
  );
}
