import type { ReactElement } from 'react';
import { LevelValue } from '@/components/atoms/LevelValue';
import { Panel } from '@/components/atoms/Panel';
import { HistoryChart } from '@/components/molecules/HistoryChart';
import type { HistorySample } from '@/hooks/useSystemMonitor';
import { formatBytes, formatPercent } from '@/services/format';
import { getUsageLevel } from '@/services/level';
import type { MemorySnapshot } from '@/types/system';

interface MemoryPanelProps {
  memory: MemorySnapshot;
  history: HistorySample[];
  windowMs: number;
}

export function MemoryPanel({ memory, history, windowMs }: MemoryPanelProps): ReactElement {
  const usage = memory.total > 0 ? memory.used / memory.total : 0;

  return (
    <Panel
      title="Memory"
      aside={memory.swapTotal > 0 ? `Swap ${formatBytes(memory.swapUsed)} of ${formatBytes(memory.swapTotal)}` : 'No swap'}
    >
      <div className="mb-2.5 flex items-baseline justify-between gap-4">
        <span className="text-4xl leading-none">
          <LevelValue value={formatPercent(usage)} level={getUsageLevel(usage)} />
        </span>
        <span className="text-xs text-ink-dim">
          <span className="text-ink-muted">{formatBytes(memory.used)}</span> of {formatBytes(memory.total)}
        </span>
      </div>
      <HistoryChart
        label="Memory usage"
        times={history.map(({ time }) => time)}
        series={[{ label: 'Memory', tone: 'memory', values: history.map((sample) => sample.memory) }]}
        windowMs={windowMs}
        max={1}
        formatValue={formatPercent}
      />
    </Panel>
  );
}
