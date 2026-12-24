import type { ReactElement } from 'react';
import { CopyButton } from '@/components/molecules/CopyButton';
import { useI18n } from '@/i18n/I18nProvider';

interface EmptyStateProps {
  message: string;
  /** Snap interface that unlocks this data in the strictly confined package. */
  snapInterface: string;
}

export function EmptyState({ message, snapInterface }: EmptyStateProps): ReactElement {
  const { t } = useI18n();

  return (
    <div className="py-1 text-xs text-ink-muted">
      <p>{message} {t.snapHint}</p>
      <CopyButton
        text={`sudo snap connect system-glancer:${snapInterface}`}
        isWrapped
        className="mt-1.5 rounded-md bg-raised px-2 py-1 text-ink"
      />
    </div>
  );
}
