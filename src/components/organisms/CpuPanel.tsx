import type { ReactElement } from 'react';
import { Panel } from '@/components/atoms/Panel';
import { CoreBars } from '@/components/molecules/CoreBars';
import { HistoryChart } from '@/components/molecules/HistoryChart';
import type { HistorySample } from '@/hooks/useSystemMonitor';
import { useI18n } from '@/i18n/I18nProvider';
import { formatCpuModel } from '@/services/format';
import type { CpuSnapshot, LoadSnapshot } from '@/types/system';

const LOAD_MINUTES = [1, 5, 15];

interface CpuPanelProps {
  cpu: CpuSnapshot;
  load: LoadSnapshot;
  history: HistorySample[];
  windowMs: number;
}

export function CpuPanel({ cpu, load, history, windowMs }: CpuPanelProps): ReactElement {
  const { t, format } = useI18n();

  return (
    <Panel title={t.cpu.title} aside={formatCpuModel(cpu.model)}>
      <div className="grid gap-6 sm:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <div className="mb-2.5 flex items-end justify-between gap-4">
            <span className="text-4xl leading-none font-semibold text-ink">{format.percent(cpu.overall)}</span>
            <span className="flex flex-wrap justify-end gap-x-2 text-xs leading-tight text-ink-dim tabular-nums" title={t.cpu.loadHint}>
              <span>{t.cpu.load}</span>
              <span className="flex gap-x-2 whitespace-nowrap">
                {[load.one, load.five, load.fifteen].map((value, index) => (
                  <span key={LOAD_MINUTES[index]}>
                    <span className="text-ink-muted">{format.load(value)}</span> {format.duration(LOAD_MINUTES[index] * 60_000)}
                  </span>
                ))}
              </span>
            </span>
          </div>
          <HistoryChart
            label={t.cpu.history}
            times={history.map(({ time }) => time)}
            series={[{ label: t.cpu.title, tone: 'cpu', values: history.map((sample) => sample.cpu) }]}
            windowMs={windowMs}
            max={1}
            formatValue={format.percent}
          />
        </div>
        <CoreBars cores={cpu.perCore} />
      </div>
    </Panel>
  );
}
