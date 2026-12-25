import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getSystemSnapshot: () => ipcRenderer.invoke('system:get-snapshot'),
  killProcess: (pid: number, startTime: string) => ipcRenderer.invoke('system:kill-process', pid, startTime),
  storeGet: (key: string) => ipcRenderer.invoke('store-get', key),
  storeSet: (key: string, value: unknown) => ipcRenderer.invoke('store-set', key, value),
  setTheme: (theme: string) => ipcRenderer.invoke('theme:set', theme),
  getLanguage: () => ipcRenderer.invoke('language:get'),
  setLanguage: (language: string) => ipcRenderer.invoke('language:set', language),
});
