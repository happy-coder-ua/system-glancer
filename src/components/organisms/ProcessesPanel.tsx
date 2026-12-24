import { useMemo, useState } from 'react';
import type { ReactElement, RefObject } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Meter } from '@/components/atoms/Meter';
import type { MeterTone } from '@/components/atoms/Meter';
import { EmptyState } from '@/components/molecules/EmptyState';
import { useI18n } from '@/i18n/I18nProvider';
import type { Messages } from '@/i18n/messages';
import { filterProcesses, getProcessName, sortProcesses } from '@/services/processes';
import type { ProcessSort, ProcessSortKey } from '@/services/processes';
import type { ProcessSnapshot } from '@/types/system';

const MAX_ROWS = 100;

interface Column {
  key: ProcessSortKey | 'command' | 'state';
  className: string;
}

// Secondary columns appear as the panel gets wider (container queries).
const COLUMNS: Column[] = [
  { key: 'name', className: 'w-44 text-left' },
  { key: 'command', className: 'hidden text-left @min-[60rem]:table-cell' },
  { key: 'pid', className: 'w-16 text-right' },
  { key: 'user', className: 'w-26 text-left' },
  { key: 'state', className: 'hidden w-22 text-left @2xl:table-cell' },
  { key: 'elapsed', className: 'hidden w-24 text-right @2xl:table-cell' },
  { key: 'cpu', className: 'w-28 text-right' },
  { key: 'memory', className: 'w-28 text-right' },
];

interface ProcessesPanelProps {
  processes: ProcessSnapshot[];
  terminatingPid: number | null;
  searchRef: RefObject<HTMLInputElement | null>;
  onTerminate: (process: ProcessSnapshot) => void;
}

function isSortable(key: Column['key']): key is ProcessSortKey {
  return key !== 'command' && key !== 'state';
}

function getStateName(state: string, states: Messages['processes']['states']): string {
  return state in states ? states[state as keyof typeof states] : state;
}

function UsageCell({ label, value, tone }: { label: string; value: number; tone: MeterTone }): ReactElement {
  const { format } = useI18n();

  return (
    <td className="px-2">
      <div className="flex items-center justify-end gap-2">
        <span className={`tabular-nums ${value > 0 ? 'text-ink' : 'text-ink-dim'}`}>{format.precisePercent(value)}</span>
        <Meter label={label} value={value / 100} tone={tone} className="h-1 w-10" />
      </div>
    </td>
  );
}

export function ProcessesPanel({ processes, terminatingPid, searchRef, onTerminate }: ProcessesPanelProps): ReactElement {
  const { t, format } = useI18n();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ProcessSort>({ key: 'cpu', direction: 'desc' });

  const matches = useMemo(
    () => sortProcesses(filterProcesses(processes, query), sort),
    [processes, query, sort],
  );
  const isFiltering = query.trim().length > 0;

  const onSort = (key: ProcessSortKey): void => {
    setSort((current) => {
      if (current.key === key) {
        return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }

      return { key, direction: key === 'name' || key === 'user' || key === 'pid' ? 'asc' : 'desc' };
    });
  };

  return (
    // The list is taken out of flow so its length never stretches the page.
    <section aria-label={t.processes.title} className="@container relative min-h-96 overflow-hidden lg:min-h-0 rounded-xl border border-line bg-panel">
      <div className="absolute inset-0 flex flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-2">
          <h2 className="font-semibold text-ink">
            {t.processes.title}
            <span className="ml-2 text-xs font-normal text-ink-dim tabular-nums">
              {isFiltering
                ? t.processes.matches(format.integer(matches.length), format.integer(processes.length))
                : format.integer(processes.length)}
            </span>
          </h2>
          <div className="relative w-72">
            <Icon name="search" className="pointer-events-none absolute top-2 left-2.5 size-4 text-ink-dim" />
            <input
              ref={searchRef}
              type="text"
              aria-label={t.processes.search}
              placeholder={t.processes.searchPlaceholder}
              className="h-8 w-full rounded-lg border border-line bg-canvas px-8 text-ink placeholder:text-ink-dim"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setQuery('');
                  event.currentTarget.blur();
                }
              }}
            />
            {isFiltering ? (
              <button
                type="button"
                aria-label={t.processes.clearSearch}
                className="absolute top-1 right-1 grid size-6 place-items-center rounded-md text-ink-dim hover:bg-raised hover:text-ink"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
              >
                <Icon name="close" className="size-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1.5 right-1.5 grid h-5 min-w-5 place-items-center rounded border border-line font-mono text-[11px] text-ink-dim">/</kbd>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto border-t border-line">
          {processes.length === 0 ? (
            <div className="px-4 py-2"><EmptyState message={t.processes.empty} snapInterface="system-observe" /></div>
          ) : (
            <table className="w-full table-fixed border-separate border-spacing-0 text-[13px]">
              <thead className="sticky top-0 z-10 bg-panel text-xs text-ink-dim">
                <tr>
                  {COLUMNS.map((column) => {
                    const { key } = column;
                    const isActive = sort.key === key;
                    return (
                      <th
                        key={key}
                        scope="col"
                        title={key === 'cpu' ? t.processes.cpuHint : undefined}
                        aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                        className={`h-8 border-b border-line px-2 font-medium first:pl-4 ${column.className}`}
                      >
                        {isSortable(key) ? (
                          <button
                            type="button"
                            className={`inline-flex items-center gap-1 rounded-sm hover:text-ink ${isActive ? 'font-semibold text-ink' : ''}`}
                            onClick={() => onSort(key)}
                          >
                            {t.processes[key]}
                            {isActive ? <Icon name={sort.direction === 'asc' ? 'up' : 'down'} className="size-3" /> : null}
                          </button>
                        ) : t.processes[key]}
                      </th>
                    );
                  })}
                  <th scope="col" className="w-11 border-b border-line"><span className="sr-only">{t.processes.actions}</span></th>
                </tr>
              </thead>
              <tbody>
                {matches.slice(0, MAX_ROWS).map((process) => {
                  const name = getProcessName(process.command);
                  return (
                    <tr key={process.pid} className="group h-8 text-ink-muted hover:bg-raised/60 focus-within:bg-raised/60">
                      <td className="truncate px-2 pl-4 font-medium text-ink" title={process.commandLine}>{name}</td>
                      <td className="hidden truncate px-2 font-mono text-xs text-ink-dim @min-[60rem]:table-cell" title={process.commandLine}>{process.commandLine}</td>
                      <td className="px-2 text-right tabular-nums">{process.pid}</td>
                      <td className="truncate px-2">{process.user}</td>
                      <td className="hidden px-2 @2xl:table-cell">{getStateName(process.state, t.processes.states)}</td>
                      <td className="hidden px-2 text-right tabular-nums @2xl:table-cell">{process.elapsed}</td>
                      <UsageCell label={`${name}, ${t.processes.cpu}`} value={process.cpu} tone="cpu" />
                      <UsageCell label={`${name}, ${t.processes.memory}`} value={process.memory} tone="memory" />
                      <td className="pr-3 text-right">
                        <button
                          type="button"
                          title={t.processes.terminate}
                          aria-label={t.processes.terminateTarget(`${name} (PID ${process.pid})`)}
                          className="inline-grid size-6 place-items-center rounded-md align-middle text-ink-dim hover:bg-critical/15 hover:text-critical-ink disabled:cursor-progress disabled:opacity-40"
                          disabled={terminatingPid === process.pid}
                          onClick={() => onTerminate(process)}
                        >
                          <Icon name="close" className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {processes.length > 0 && matches.length === 0 ? (
            <p className="px-4 py-6 text-center text-ink-muted">{t.processes.noMatches(query.trim())}</p>
          ) : null}
          {matches.length > MAX_ROWS ? (
            <p className="px-4 py-3 text-xs text-ink-dim">{t.processes.truncated(format.integer(MAX_ROWS), format.integer(matches.length))}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
