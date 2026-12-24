import { useState } from 'react';
import type { PointerEvent, ReactElement } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { CHART_HEIGHT, CHART_WIDTH, buildAreaPath, buildStepPath, findSampleAt, scaleX } from '@/services/chart';

export interface ChartSeries {
  label: string;
  tone: 'cpu' | 'memory' | 'download' | 'upload';
  values: number[];
}

interface HistoryChartProps {
  label: string;
  times: number[];
  series: ChartSeries[];
  windowMs: number;
  max: number;
  formatValue: (value: number) => string;
}

const TONE_CLASSES: Record<ChartSeries['tone'], string> = {
  cpu: 'text-cpu',
  memory: 'text-memory',
  download: 'text-download',
  upload: 'text-upload',
};

export function HistoryChart({ label, times, series, windowMs, max, formatValue }: HistoryChartProps): ReactElement {
  const { t, format } = useI18n();
  // Kept as a share of the width so the readout tracks the pointer while data scrolls.
  const [pointerRatio, setPointerRatio] = useState<number | null>(null);

  const end = times[times.length - 1] ?? 0;
  const scale = { start: end - windowMs, end, max };
  const hoveredIndex = pointerRatio === null ? -1 : findSampleAt(times, scale.start + pointerRatio * windowMs);
  const hoveredLeft = hoveredIndex > 0 ? Math.max(0, scaleX(times[hoveredIndex - 1], scale)) : 0;
  const hoveredRight = hoveredIndex > 0 ? scaleX(times[hoveredIndex], scale) : 0;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setPointerRatio(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)));
  };

  const summary = series
    .map(({ label: name, values }) => {
      const recent = values.slice(1);
      return recent.length > 0
        ? t.chart.summary(name, formatValue(recent[recent.length - 1]), formatValue(Math.max(...recent)))
        : t.chart.collecting(name);
    })
    .join('; ');

  return (
    <div>
      <div className="relative h-18" onPointerMove={onPointerMove} onPointerLeave={() => setPointerRatio(null)}>
        <svg
          role="img"
          aria-label={`${t.chart.last(label, format.duration(windowMs))} ${summary}`}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          preserveAspectRatio="none"
          className="block size-full"
        >
          <g className="stroke-line" strokeWidth="1">
            <path d={`M0,1H${CHART_WIDTH}`} vectorEffect="non-scaling-stroke" />
            <path d={`M0,${CHART_HEIGHT / 2}H${CHART_WIDTH}`} vectorEffect="non-scaling-stroke" />
            <path d={`M0,${CHART_HEIGHT - 1}H${CHART_WIDTH}`} vectorEffect="non-scaling-stroke" />
          </g>
          {hoveredIndex > 0 ? (
            <rect x={hoveredLeft} y="0" width={hoveredRight - hoveredLeft} height={CHART_HEIGHT} className="fill-ink/12" />
          ) : null}
          {series.map(({ label: name, tone, values }) => (
            <g key={name} className={TONE_CLASSES[tone]}>
              <path d={buildAreaPath(times, values, scale)} fill="currentColor" fillOpacity="0.12" />
              <path
                d={buildStepPath(times, values, scale)}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>
        {hoveredIndex > 0 ? (
          <div
            className="pointer-events-none absolute bottom-full z-20 mb-1 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-xs whitespace-nowrap shadow-overlay"
            style={hoveredRight > CHART_WIDTH / 2
              ? { right: `${100 - (hoveredRight / CHART_WIDTH) * 100}%` }
              : { left: `${(hoveredLeft / CHART_WIDTH) * 100}%` }}
          >
            <div className="text-ink-dim tabular-nums">{format.time(times[hoveredIndex])}</div>
            {series.map(({ label: name, tone, values }) => (
              <div key={name} className="flex items-center gap-2">
                <span aria-hidden="true" className={`h-0.5 w-3 rounded-full bg-current ${TONE_CLASSES[tone]}`} />
                <span className="font-semibold text-ink tabular-nums">{formatValue(values[hoveredIndex])}</span>
                <span className="text-ink-muted">{name}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-1 flex justify-between text-[11px] leading-4 text-ink-dim tabular-nums">
        <span>{t.chart.ago(format.duration(windowMs))}</span>
        <span>{t.chart.scale(formatValue(max))}</span>
        <span>{t.chart.now}</span>
      </div>
    </div>
  );
}
