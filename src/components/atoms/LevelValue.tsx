import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { useI18n } from '@/i18n/I18nProvider';
import type { Level } from '@/services/level';

interface LevelValueProps {
  value: string;
  level: Level;
}

const LEVEL_CLASSES: Record<Level, string> = {
  normal: 'text-ink',
  warning: 'text-warning-ink',
  critical: 'text-critical-ink',
};

/** A reading that gains an icon, not only a color, once it needs attention. */
export function LevelValue({ value, level }: LevelValueProps): ReactElement {
  const { t } = useI18n();

  return (
    <span className={`inline-flex shrink-0 items-baseline gap-1 font-semibold tabular-nums ${LEVEL_CLASSES[level]}`}>
      {level !== 'normal' ? (
        <>
          <Icon name="warning" className="size-[0.9em] self-center" />
          <span className="sr-only">{level === 'critical' ? t.critical : t.high}</span>
        </>
      ) : null}
      {value}
    </span>
  );
}
