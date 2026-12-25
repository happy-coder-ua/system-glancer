/// <reference types="vite/client" />

import type { KillProcessResult, Language, SystemSnapshot, ThemeSource } from '@/types/system';

interface ElectronAPI {
  getSystemSnapshot: () => Promise<SystemSnapshot>;
  killProcess: (pid: number, startTime: string) => Promise<KillProcessResult>;
  storeGet: (key: string) => Promise<unknown>;
  storeSet: (key: string, value: unknown) => Promise<void>;
  setTheme: (theme: ThemeSource) => Promise<void>;
  getLanguage: () => Promise<Language>;
  setLanguage: (language: Language) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
