import type { ProcessSnapshot } from '@/types/system';

export type ProcessSortKey = 'name' | 'pid' | 'user' | 'elapsed' | 'cpu' | 'memory';

export interface ProcessSort {
  key: ProcessSortKey;
  direction: 'asc' | 'desc';
}

const PROCESS_STATES: Record<string, string> = {
  R: 'Running',
  S: 'Sleeping',
  D: 'Waiting',
  T: 'Stopped',
  Z: 'Zombie',
  I: 'Idle',
};

export function getProcessName(command: string): string {
  const trimmed = command.trim();
  // Kernel workers such as "kworker/0:1" contain slashes without being paths.
  return trimmed.startsWith('/') ? trimmed.split('/').pop() || trimmed : trimmed;
}

export function getProcessState(state: string): string {
  return PROCESS_STATES[state.toUpperCase()] ?? state;
}

/** Converts the `[[dd-]hh:]mm:ss` format printed by ps into seconds. */
export function parseElapsedSeconds(elapsed: string): number {
  const [time, days = '0'] = elapsed.split('-').reverse();
  const seconds = time.split(':').reduce((total, part) => total * 60 + Number(part), 0);
  return Number(days) * 86400 + seconds;
}

export function filterProcesses(processes: ProcessSnapshot[], query: string): ProcessSnapshot[] {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) {
    return processes;
  }

  return processes.filter((process) => (
    process.command.toLowerCase().includes(needle)
    || process.commandLine.toLowerCase().includes(needle)
    || process.user.toLowerCase().includes(needle)
    || String(process.pid).includes(needle)
  ));
}

function compareProcesses(left: ProcessSnapshot, right: ProcessSnapshot, key: ProcessSortKey): number {
  switch (key) {
    case 'name':
      return getProcessName(left.command).localeCompare(getProcessName(right.command));
    case 'user':
      return left.user.localeCompare(right.user);
    case 'elapsed':
      return parseElapsedSeconds(left.elapsed) - parseElapsedSeconds(right.elapsed);
    default:
      return left[key] - right[key];
  }
}

export function sortProcesses(processes: ProcessSnapshot[], sort: ProcessSort): ProcessSnapshot[] {
  const factor = sort.direction === 'asc' ? 1 : -1;
  // Ties fall back to the PID so rows do not shuffle between refreshes.
  return [...processes].sort((left, right) => (
    compareProcesses(left, right, sort.key) * factor || left.pid - right.pid
  ));
}

export function describeTerminateError(error: string | undefined): string {
  if (error?.includes('EPERM')) {
    return 'permission denied, it belongs to another user';
  }

  if (error?.includes('ESRCH')) {
    return 'it has already exited';
  }

  return error ?? 'unknown error';
}
