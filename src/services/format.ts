import type { Language } from '@/types/system';

const UNITS = {
  en: { bytes: ['B', 'KB', 'MB', 'GB', 'TB'], day: 'd', hour: 'h', minute: 'm', shortMinute: 'min', second: 's' },
  uk: { bytes: ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'], day: 'д', hour: 'год', minute: 'хв', shortMinute: 'хв', second: 'с' },
} satisfies Record<Language, unknown>;

export type PluralForm = 'one' | 'few' | 'many' | 'other';

export interface Formatters {
  bytes: (value: number) => string;
  ratePerSecond: (value: number) => string;
  /** Formats a share from 0 to 1 as a whole percent. */
  percent: (value: number) => string;
  /** Formats a value that is already a percent, with one decimal. */
  precisePercent: (value: number) => string;
  load: (value: number) => string;
  temperature: (value: number) => string;
  time: (timestamp: number) => string;
  /** Formats a chart span, such as "30 s" or "2 min". */
  duration: (milliseconds: number) => string;
  /** Formats seconds since boot, such as "2d 4h 12m". */
  uptime: (seconds: number) => string;
  integer: (value: number) => string;
  pluralForm: (value: number) => PluralForm;
}

export function createFormatters(language: Language): Formatters {
  const units = UNITS[language];
  const unitSpace = language === 'en' ? '' : ' ';
  const integer = new Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  const oneDecimal = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const twoDecimals = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const plural = new Intl.PluralRules(language);
  const time = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const bytes = (value: number): string => {
    if (value <= 0) {
      return `0 ${units.bytes[0]}`;
    }

    const exponent = Math.min(Math.max(0, Math.floor(Math.log(value) / Math.log(1024))), units.bytes.length - 1);
    const amount = value / 1024 ** exponent;
    const format = amount >= 10 || exponent === 0 ? integer : oneDecimal;
    return `${format.format(amount)} ${units.bytes[exponent]}`;
  };

  return {
    bytes,
    ratePerSecond: (value) => `${bytes(value)}/${units.second}`,
    percent: (value) => `${integer.format(value * 100)}%`,
    precisePercent: (value) => `${oneDecimal.format(value)}%`,
    load: (value) => twoDecimals.format(value),
    temperature: (value) => `${integer.format(value)}°C`,
    time: (timestamp) => time.format(new Date(timestamp)),
    duration: (milliseconds) => {
      const seconds = Math.round(milliseconds / 1000);
      return seconds < 60 ? `${seconds} ${units.second}` : `${Math.round(seconds / 60)} ${units.shortMinute}`;
    },
    uptime: (seconds) => {
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor((seconds % 86400) / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      return [
        days > 0 ? `${days}${unitSpace}${units.day}` : null,
        days > 0 || hours > 0 ? `${hours}${unitSpace}${units.hour}` : null,
        `${minutes}${unitSpace}${units.minute}`,
      ].filter(Boolean).join(' ');
    },
    integer: (value) => integer.format(value),
    // English and Ukrainian use only these four forms.
    pluralForm: (value) => plural.select(value) as PluralForm,
  };
}

export function formatCpuModel(model: string): string {
  return model
    .replace(/\((R|TM|C)\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}
