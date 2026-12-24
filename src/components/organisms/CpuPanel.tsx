import type { ReactElement } from 'react';
import { Panel } from '@/components/atoms/Panel';
import { CoreBars } from '@/components/molecules/CoreBars';
import { HistoryChart } from '@/components/molecules/HistoryChart';
import type { HistorySample } from '@/hooks/useSystemMonitor';
import { formatCpuModel, formatLoad, formatPercent } from '@/services/format';
import type { CpuSnapshot, LoadSnapshot } from '@/types/system';

interface CpuPanelProps {
  cpu: CpuSnapshot;
  load: LoadSnapshot;
  history: HistorySample[];
  windowMs: number;
}

export function CpuPanel({ cpu, load, history, windowMs }: CpuPanelProps): ReactElement {
  return (
    <Panel title="CPU" aside={formatCpuModel(cpu.model)}>
      <div className="grid gap-6 sm:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <div className="mb-2.5 flex items-baseline justify-between gap-4">
            <span className="text-4xl leading-none font-semibold text-ink">{formatPercent(cpu.overall)}</span>
            <span className="text-xs text-ink-dim tabular-nums" title="Average number of processes waiting to run over the last 1, 5 and 15 minutes">
              Load <span className="text-ink-muted">{formatLoad(load.one)}</span> 1m{' '}
              <span className="ml-1.5 text-ink-muted">{formatLoad(load.five)}</span> 5m{' '}
              <span className="ml-1.5 text-ink-muted">{formatLoad(load.fifteen)}</span> 15m
            </span>
          </div>
          <HistoryChart
            label="CPU usage"
            times={history.map(({ time }) => time)}
            series={[{ label: 'CPU', tone: 'cpu', values: history.map((sample) => sample.cpu) }]}
            windowMs={windowMs}
            max={1}
            formatValue={formatPercent}
          />
        </div>
        <CoreBars cores={cpu.perCore} />
      </div>
    </Panel>
  );
}
