import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import type { IconName } from '@/components/atoms/Icon';
import { Panel } from '@/components/atoms/Panel';
import { HistoryChart } from '@/components/molecules/HistoryChart';
import type { HistorySample } from '@/hooks/useSystemMonitor';
import { useI18n } from '@/i18n/I18nProvider';
import { getNiceByteMax } from '@/services/chart';

interface NetworkPanelProps {
  history: HistorySample[];
  windowMs: number;
}

function Rate({ label, icon, colorClassName, value }: {
  label: string;
  icon: IconName;
  colorClassName: string;
  value: string;
}): ReactElement {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <Icon name={icon} className={`size-4 ${colorClassName}`} />
      <span className="sr-only">{label}</span>
      <span className="truncate text-2xl leading-9 font-semibold text-ink">{value}</span>
    </div>
  );
}

export function NetworkPanel({ history, windowMs }: NetworkPanelProps): ReactElement {
  const { t, format } = useI18n();
  const latest = history[history.length - 1];
  const visible = history.filter(({ time }) => time > latest.time - windowMs);
  const peak = Math.max(...visible.map(({ download, upload }) => Math.max(download, upload)));

  return (
    <Panel title={t.network.title} aside={t.network.scope}>
      <div className="mb-2.5 grid grid-cols-2 gap-4">
        <Rate label={t.network.download} icon="down" colorClassName="text-download" value={format.ratePerSecond(latest.download)} />
        <Rate label={t.network.upload} icon="up" colorClassName="text-upload" value={format.ratePerSecond(latest.upload)} />
      </div>
      <HistoryChart
        label={t.network.history}
        times={history.map(({ time }) => time)}
        series={[
          { label: t.network.download, tone: 'download', values: history.map(({ download }) => download) },
          { label: t.network.upload, tone: 'upload', values: history.map(({ upload }) => upload) },
        ]}
        windowMs={windowMs}
        max={getNiceByteMax(peak)}
        formatValue={format.ratePerSecond}
      />
    </Panel>
  );
}
