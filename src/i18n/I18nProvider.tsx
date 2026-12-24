import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { MESSAGES } from '@/i18n/messages';
import type { Messages } from '@/i18n/messages';
import { createFormatters } from '@/services/format';
import type { Formatters } from '@/services/format';
import type { Language } from '@/types/system';

interface I18n {
  language: Language;
  t: Messages;
  format: Formatters;
  changeLanguage: (language: Language) => void;
}

const I18nContext = createContext<I18n | null>(null);

export function useI18n(): I18n {
  const i18n = useContext(I18nContext);
  if (!i18n) {
    throw new Error('useI18n must be used inside I18nProvider');
  }

  return i18n;
}

/** The main process owns the language because it also translates the application menu. */
export function I18nProvider({ children }: { children: ReactNode }): ReactElement | null {
  const [language, setLanguage] = useState<Language | null>(null);

  useEffect(() => {
    let mounted = true;

    window.electronAPI.getLanguage()
      .catch((): Language => 'en')
      .then((value) => {
        if (mounted) {
          setLanguage(value);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (language) {
      document.documentElement.lang = language;
    }
  }, [language]);

  const changeLanguage = useCallback((value: Language) => {
    setLanguage(value);
    window.electronAPI.setLanguage(value).catch(() => undefined);
  }, []);

  const i18n = useMemo(() => (
    language ? { language, t: MESSAGES[language], format: createFormatters(language), changeLanguage } : null
  ), [language, changeLanguage]);

  // Rendering starts once the language is known, so the text never flashes in the wrong one.
  return i18n ? <I18nContext value={i18n}>{children}</I18nContext> : null;
}
