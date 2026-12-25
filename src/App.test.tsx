import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';

function getPanel(name: string): HTMLElement {
  return screen.getByRole('region', { name });
}

function getProcessNames(): Array<string | null> {
  return within(getPanel('Processes'))
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent);
}

async function renderDashboard(): Promise<void> {
  render(<App />);
  await screen.findByRole('heading', { name: 'ubuntu-box' });
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the dashboard with system data', async () => {
    await renderDashboard();

    expect(screen.getByText(/Linux 6\.8\.0 · x64 · up 2d 4h 12m/)).toBeInTheDocument();
    expect(within(getPanel('CPU')).getByText('32%')).toBeInTheDocument();
    expect(within(getPanel('CPU')).getAllByRole('meter')).toHaveLength(4);
    expect(within(getPanel('Memory')).getByText('Swap 512 MB of 4.0 GB')).toBeInTheDocument();
    expect(within(getPanel('Disks')).getByText('SAMSUNG MZALQ512HBLU-00BL2')).toBeInTheDocument();
    expect(getPanel('Disks')).toHaveTextContent('Read 3.0 MB/sWrite 0 B/s');

    const interfaces = within(getPanel('Interfaces'));
    expect(interfaces.getByRole('button', { name: '192.168.0.10' })).toBeInTheDocument();
    expect(interfaces.getByRole('button', { name: 'fe80::1234' })).toBeInTheDocument();
    expect(interfaces.getByText('Mask 255.255.255.0, /64 · Gateway 192.168.0.1')).toBeInTheDocument();

    expect(getProcessNames()).toEqual(['gnome-shell', 'postgres']);
  });

  it('leaves loopback traffic out of the network total', async () => {
    await renderDashboard();

    expect(within(getPanel('Network')).getByText('2.0 KB/s')).toBeInTheDocument();
    expect(within(getPanel('Network')).getByText('1.0 KB/s')).toBeInTheDocument();
  });

  it('marks readings close to their limit with more than color', async () => {
    await renderDashboard();

    const temperatures = within(getPanel('Temperatures'));
    expect(temperatures.getByText('NVMe drive').parentElement).toHaveTextContent('High:84°C');
    expect(temperatures.getByText('CPU core 1').parentElement).not.toHaveTextContent('High:');
  });

  it('sorts and filters processes', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('button', { name: 'Memory' }));
    expect(getProcessNames()).toEqual(['postgres', 'gnome-shell']);
    expect(screen.getByRole('columnheader', { name: 'Memory' })).toHaveAttribute('aria-sort', 'descending');

    await user.keyboard('/wayland');
    expect(screen.getByRole('textbox', { name: 'Search processes' })).toHaveValue('wayland');
    expect(getProcessNames()).toEqual(['gnome-shell']);

    await user.keyboard('zzz');
    expect(screen.getByText('No process matches “waylandzzz”.')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(getProcessNames()).toHaveLength(2);
  });

  it('terminates a process only after confirmation', async () => {
    const user = userEvent.setup();
    await renderDashboard();
    const terminateButton = screen.getByRole('button', { name: 'Terminate postgres (PID 2002)' });

    await user.click(terminateButton);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.electronAPI.killProcess).not.toHaveBeenCalled();

    vi.mocked(window.electronAPI.killProcess).mockResolvedValueOnce({ ok: false, error: 'kill EPERM' });
    await user.click(terminateButton);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Terminate' }));
    expect(window.electronAPI.killProcess).toHaveBeenCalledExactlyOnceWith(2002, '320');
    expect(await screen.findByText(/Can’t terminate postgres \(PID 2002\): permission denied/)).toBeInTheDocument();
  });

  it('stops polling while paused', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await renderDashboard();
    await act(() => vi.advanceTimersByTimeAsync(4100));
    const callsBeforePause = vi.mocked(window.electronAPI.getSystemSnapshot).mock.calls.length;
    expect(callsBeforePause).toBeGreaterThan(1);

    fireEvent.keyDown(window, { code: 'KeyP', key: 'p' });
    expect(screen.getByText(/^Paused at/)).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(10000));
    expect(window.electronAPI.getSystemSnapshot).toHaveBeenCalledTimes(callsBeforePause);

    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    await waitFor(() => {
      expect(window.electronAPI.getSystemSnapshot).toHaveBeenCalledTimes(callsBeforePause + 1);
    });
  });

  it('keeps the last data on screen when a refresh fails', async () => {
    await renderDashboard();
    vi.mocked(window.electronAPI.getSystemSnapshot).mockRejectedValueOnce(new Error('offline'));

    fireEvent.click(screen.getByRole('radio', { name: '5 s' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Can’t read metrics');
    expect(window.electronAPI.storeSet).toHaveBeenCalledWith('refresh_interval_ms', 5000);
    expect(getProcessNames()).toHaveLength(2);
  });

  it('hides disk speeds when the kernel reports none', async () => {
    const snapshot = await window.electronAPI.getSystemSnapshot();
    vi.mocked(window.electronAPI.getSystemSnapshot).mockResolvedValueOnce({
      ...snapshot,
      disks: snapshot.disks.map((disk) => ({ ...disk, readBytesPerSecond: null, writeBytesPerSecond: null })),
    });
    await renderDashboard();

    expect(getPanel('Disks')).not.toHaveTextContent('Read');
  });

  it('warns about full disks but not about read-only images', async () => {
    const snapshot = await window.electronAPI.getSystemSnapshot();
    const [disk] = snapshot.disks;
    vi.mocked(window.electronAPI.getSystemSnapshot).mockResolvedValueOnce({
      ...snapshot,
      disks: [
        { ...disk, usage: 1 },
        { ...disk, mount: '/media/sekam/Ubuntu', usage: 1, isReadOnly: true },
      ],
    });
    await renderDashboard();

    const [fullDisk, image] = within(getPanel('Disks')).getAllByRole('listitem');
    expect(fullDisk).toHaveTextContent('Critical:100%');
    expect(image).toHaveTextContent('100%');
    expect(image).not.toHaveTextContent('Critical:');
  });

  it('forgets samples from the future when the clock is set back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const snapshot = await window.electronAPI.getSystemSnapshot();
    const getSnapshot = vi.mocked(window.electronAPI.getSystemSnapshot);
    const hour = 3_600_000;
    for (const [timestamp, overall] of [[hour, 0.9], [hour + 2000, 0.9], [1000, 0.1], [3000, 0.2]]) {
      getSnapshot.mockResolvedValueOnce({ ...snapshot, timestamp, cpu: { ...snapshot.cpu, overall } });
    }
    await renderDashboard();
    await act(() => vi.advanceTimersByTimeAsync(2100));
    expect(screen.getByRole('img', { name: /CPU now 90%, peak 90%/ })).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(4000));
    expect(screen.getByRole('img', { name: /CPU now 20%, peak 20%/ })).toBeInTheDocument();
  });

  it('switches the whole interface to Ukrainian', async () => {
    const user = userEvent.setup();
    await renderDashboard();

    await user.click(screen.getByRole('radio', { name: 'УКР' }));
    expect(window.electronAPI.setLanguage).toHaveBeenCalledWith('uk');
    expect(document.documentElement.lang).toBe('uk');
    expect(screen.getByText(/працює 2 д 4 год 12 хв/)).toBeInTheDocument();
    expect(within(getPanel('Процесор')).getByText('4 ядра')).toBeInTheDocument();
    expect(getPanel('Диски')).toHaveTextContent('Читання 3,0 МБ/сЗапис 0 Б/с');
    expect(within(getPanel('Процеси')).getByText('3,2%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Завершити postgres (PID 2002)' }));
    expect(screen.getByRole('dialog', { name: 'Завершити postgres?' })).toBeInTheDocument();
  });

  it('starts in the language chosen by the main process', async () => {
    vi.mocked(window.electronAPI.getLanguage).mockResolvedValueOnce('uk');
    await renderDashboard();

    expect(screen.getByRole('radio', { name: 'УКР' })).toBeChecked();
    expect(getPanel('Пам’ять')).toBeInTheDocument();
  });

  it('applies the chosen theme through the main process', async () => {
    await renderDashboard();

    fireEvent.click(screen.getByRole('radio', { name: 'Light theme' }));
    expect(window.electronAPI.setTheme).toHaveBeenCalledWith('light');
    expect(screen.getByRole('radio', { name: 'Light theme' })).toBeChecked();
  });
});
