import type { ReactElement } from 'react';
import { LevelValue } from '@/components/atoms/LevelValue';
import { Panel } from '@/components/atoms/Panel';
import { HistoryChart } from '@/components/molecules/HistoryChart';
import type { HistorySample } from '@/hooks/useSystemMonitor';
import { useI18n } from '@/i18n/I18nProvider';
import { getUsageLevel } from '@/services/level';
import type { MemorySnapshot } from '@/types/system';

interface MemoryPanelProps {
  memory: MemorySnapshot;
  history: HistorySample[];
  windowMs: number;
}

export function MemoryPanel({ memory, history, windowMs }: MemoryPanelProps): ReactElement {
  const { t, format } = useI18n();
  const usage = memory.total > 0 ? memory.used / memory.total : 0;

  return (
    <Panel
      title={t.memory.title}
      aside={memory.swapTotal > 0
        ? `${t.memory.swap} ${format.bytes(memory.swapUsed)} ${t.ofTotal(format.bytes(memory.swapTotal))}`
        : t.memory.noSwap}
    >
      <div className="mb-2.5 flex items-baseline justify-between gap-4">
        <span className="text-4xl leading-none">
          <LevelValue value={format.percent(usage)} level={getUsageLevel(usage)} />
        </span>
        <span className="text-xs text-ink-dim">
          <span className="text-ink-muted">{format.bytes(memory.used)}</span> {t.ofTotal(format.bytes(memory.total))}
        </span>
      </div>
      <HistoryChart
        label={t.memory.history}
        times={history.map(({ time }) => time)}
        series={[{ label: t.memory.title, tone: 'memory', values: history.map((sample) => sample.memory) }]}
        windowMs={windowMs}
        max={1}
        formatValue={format.percent}
      />
    </Panel>
  );
}
