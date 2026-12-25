import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { CpuPanel } from '@/components/organisms/CpuPanel';
import { DisksPanel } from '@/components/organisms/DisksPanel';
import { InterfacesPanel } from '@/components/organisms/InterfacesPanel';
import { MemoryPanel } from '@/components/organisms/MemoryPanel';
import { NetworkPanel } from '@/components/organisms/NetworkPanel';
import { ProcessesPanel } from '@/components/organisms/ProcessesPanel';
import { SensorsPanel } from '@/components/organisms/SensorsPanel';
import { TerminateDialog } from '@/components/organisms/TerminateDialog';
import { TopBar } from '@/components/organisms/TopBar';
import { CHART_SAMPLES, useSystemMonitor } from '@/hooks/useSystemMonitor';
import { useTheme } from '@/hooks/useTheme';
import { I18nProvider, useI18n } from '@/i18n/I18nProvider';
import { describeTerminateError, getProcessName } from '@/services/processes';
import type { ProcessSnapshot } from '@/types/system';

const NOTICE_DURATION = 4000;

interface Notice {
  text: string;
  isError: boolean;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && target.type === 'text';
}

function Dashboard(): ReactElement {
  const { t } = useI18n();
  const monitor = useSystemMonitor();
  const [theme, changeTheme] = useTheme();
  const [processToTerminate, setProcessToTerminate] = useState<ProcessSnapshot | null>(null);
  const [terminatingPid, setTerminatingPid] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { snapshot, history, togglePaused } = monitor;
  const isDialogOpen = processToTerminate !== null;
  const windowMs = monitor.refreshInterval * CHART_SAMPLES;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (isDialogOpen || event.altKey) {
        return;
      }

      const hasModifier = event.ctrlKey || event.metaKey;
      const isFindShortcut = hasModifier && event.code === 'KeyF';
      if (isFindShortcut || ((event.key === '/' || event.code === 'Slash') && !hasModifier && !isTyping(event.target))) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (event.code === 'KeyP' && !hasModifier && !event.repeat && !isTyping(event.target)) {
        togglePaused();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDialogOpen, togglePaused]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timerId = window.setTimeout(() => setNotice(null), NOTICE_DURATION);
    return () => window.clearTimeout(timerId);
  }, [notice]);

  const terminate = async (process: ProcessSnapshot): Promise<void> => {
    const target = `${getProcessName(process.command)} (PID ${process.pid})`;
    setProcessToTerminate(null);
    setTerminatingPid(process.pid);

    try {
      const result = await window.electronAPI.killProcess(process.pid, process.startTime);
      setNotice(result.ok
        ? { text: t.terminate.sent(target), isError: false }
        : { text: t.terminate.failed(target, describeTerminateError(result.error, t.terminate)), isError: true });
    } catch {
      setNotice({ text: t.terminate.failed(target, t.terminate.unknownError), isError: true });
    } finally {
      setTerminatingPid(null);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[1920px] flex-col gap-3 px-5 py-3 font-sans lg:h-screen lg:min-h-150">
      <TopBar
        snapshot={snapshot}
        hasError={monitor.hasError}
        isPaused={monitor.isPaused}
        refreshInterval={monitor.refreshInterval}
        theme={theme}
        onTogglePaused={togglePaused}
        onRefreshIntervalChange={monitor.changeRefreshInterval}
        onThemeChange={changeTheme}
      />

      {snapshot ? (
        // On desktop widths the page never scrolls: only the process list and the side column do.
        <main className="grid min-h-0 flex-1 grid-cols-2 gap-3 lg:grid-cols-[17fr_10fr_10fr] lg:grid-rows-[auto_minmax(0,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <CpuPanel cpu={snapshot.cpu} load={snapshot.load} history={history} windowMs={windowMs} />
          </div>
          <MemoryPanel memory={snapshot.memory} history={history} windowMs={windowMs} />
          <NetworkPanel history={history} windowMs={windowMs} />
          <div className="col-span-2 grid">
            <ProcessesPanel
              processes={snapshot.processes}
              terminatingPid={terminatingPid}
              searchRef={searchRef}
              onTerminate={setProcessToTerminate}
            />
          </div>
          <div className="relative col-span-2 grid content-start gap-3 sm:grid-cols-2 lg:col-span-1 lg:-mr-3 lg:grid-cols-1 lg:overflow-y-auto lg:pr-1 lg:[scrollbar-gutter:stable]">
            <DisksPanel disks={snapshot.disks} />
            <InterfacesPanel networks={snapshot.networks} />
            <div className="sm:max-lg:col-span-2">
              <SensorsPanel sensors={snapshot.sensors} />
            </div>
          </div>
        </main>
      ) : (
        <main className="grid flex-1 place-items-center text-ink-muted">
          {monitor.hasError ? t.loadingFailed : t.loading}
        </main>
      )}

      {processToTerminate ? (
        <TerminateDialog
          process={processToTerminate}
          onCancel={() => setProcessToTerminate(null)}
          onConfirm={() => {
            void terminate(processToTerminate);
          }}
        />
      ) : null}

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-6">
        {notice ? (
          <div className={`rounded-lg border bg-panel px-4 py-2.5 shadow-overlay ${notice.isError ? 'border-critical text-critical-ink' : 'border-line text-ink'}`}>
            {notice.text}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function App(): ReactElement {
  return (
    <I18nProvider>
      <Dashboard />
    </I18nProvider>
  );
}

export default App;
