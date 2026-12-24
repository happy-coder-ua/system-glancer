import { useCallback, useEffect, useState } from 'react';
import type { ThemeSource } from '@/types/system';

const THEME_KEY = 'theme';
const DEFAULT_THEME: ThemeSource = 'dark';

function isThemeSource(value: unknown): value is ThemeSource {
  return value === 'system' || value === 'light' || value === 'dark';
}

/** The main process applies the theme; the renderer only mirrors the choice. */
export function useTheme(): [ThemeSource, (value: ThemeSource) => void] {
  const [theme, setTheme] = useState<ThemeSource>(DEFAULT_THEME);

  useEffect(() => {
    let mounted = true;

    window.electronAPI.storeGet(THEME_KEY)
      .then((value) => {
        if (mounted && isThemeSource(value)) {
          setTheme(value);
        }
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  const changeTheme = useCallback((value: ThemeSource) => {
    setTheme(value);
    window.electronAPI.setTheme(value).catch(() => undefined);
  }, []);

  return [theme, changeTheme];
}
