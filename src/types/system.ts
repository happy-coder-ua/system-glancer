export interface CpuCoreUsage {
  label: string;
  usage: number;
}

export interface CpuSnapshot {
  model: string;
  cores: number;
  overall: number;
  perCore: CpuCoreUsage[];
}

export interface MemorySnapshot {
  total: number;
  used: number;
  free: number;
  swapTotal: number;
  swapUsed: number;
}

export interface LoadSnapshot {
  one: number;
  five: number;
  fifteen: number;
  /** Seconds since boot. */
  uptime: number;
}

export interface DiskSnapshot {
  device: string;
  deviceLabel: string;
  deviceDetails?: string;
  mount: string;
  used: number;
  total: number;
  usage: number;
  /** Null when the kernel reports no counters for the device. */
  readBytesPerSecond: number | null;
  writeBytesPerSecond: number | null;
}

export interface NetworkSnapshot {
  name: string;
  addresses: string[];
  subnetMasks: string[];
  gateways: string[];
  rxBytesPerSecond: number;
  txBytesPerSecond: number;
}

export interface ProcessSnapshot {
  pid: number;
  user: string;
  state: string;
  elapsed: string;
  command: string;
  commandLine: string;
  /** Percent of one core since the previous snapshot; exceeds 100 when several cores are used. */
  cpu: number;
  /** Percent of all RAM. */
  memory: number;
}

export interface SensorSnapshot {
  name: string;
  value: string;
}

export interface KillProcessResult {
  ok: boolean;
  error?: string;
}

export type Language = 'en' | 'uk';

export type ThemeSource = 'system' | 'light' | 'dark';

export interface SystemSnapshot {
  hostname: string;
  platform: string;
  kernel: string;
  cpu: CpuSnapshot;
  memory: MemorySnapshot;
  load: LoadSnapshot;
  disks: DiskSnapshot[];
  networks: NetworkSnapshot[];
  processes: ProcessSnapshot[];
  sensors: SensorSnapshot[];
  timestamp: number;
}
