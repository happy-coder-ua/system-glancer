import { useState } from 'react';
import type { ReactElement } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import type { CpuCoreUsage } from '@/types/system';

const MAX_LABELED_CORES = 16;
const MAX_ALWAYS_LABELED_CORES = 8;

interface CoreBarsProps {
  cores: CpuCoreUsage[];
}

function findBusiestCore(cores: CpuCoreUsage[]): number {
  return cores.reduce((busiest, core, index) => (core.usage > cores[busiest].usage ? index : busiest), 0);
}

export function CoreBars({ cores }: CoreBarsProps): ReactElement | null {
  const { t, format } = useI18n();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (cores.length === 0) {
    return null;
  }

  const activeIndex = hoveredIndex !== null && hoveredIndex < cores.length ? hoveredIndex : null;
  const shownIndex = activeIndex ?? findBusiestCore(cores);

  return (
    <div className="@container flex h-full min-w-0 flex-col">
      <div className="flex items-baseline justify-between gap-3 text-xs text-ink-dim">
        <span>{cores.length} {t.cpu.cores[format.pluralForm(cores.length)]}</span>
        <span className="tabular-nums">
          {activeIndex === null ? t.cpu.busiestCore(shownIndex + 1) : t.cpu.core(shownIndex + 1)}{' '}
          <span className="font-semibold text-ink">{format.percent(cores[shownIndex].usage)}</span>
        </span>
      </div>
      <div className="mt-2 flex min-h-16 flex-1" onPointerLeave={() => setHoveredIndex(null)}>
        {cores.map((core, index) => (
          <div
            key={core.label}
            role="meter"
            aria-label={t.cpu.core(index + 1)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(core.usage * 100)}
            className="group flex min-w-0 flex-1 flex-col items-center px-px"
            onPointerEnter={() => setHoveredIndex(index)}
          >
            <div className="relative w-full max-w-6 flex-1 overflow-hidden rounded-sm bg-cpu/15 group-hover:bg-cpu/30">
              <div
                className="absolute inset-x-0 bottom-0 rounded-t-sm bg-cpu transition-[height] duration-300"
                style={{ height: `${core.usage * 100}%` }}
              />
            </div>
            {cores.length <= MAX_LABELED_CORES ? (
              <span className={`mt-1 text-[11px] leading-4 text-ink-dim tabular-nums group-hover:text-ink ${cores.length > MAX_ALWAYS_LABELED_CORES ? 'hidden @min-[14rem]:block' : ''}`}>
                {index + 1}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
