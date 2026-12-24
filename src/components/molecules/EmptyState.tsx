import type { ReactElement } from 'react';
import { CopyButton } from '@/components/molecules/CopyButton';

interface EmptyStateProps {
  message: string;
  /** Snap interface that unlocks this data in the strictly confined package. */
  snapInterface: string;
}

export function EmptyState({ message, snapInterface }: EmptyStateProps): ReactElement {
  return (
    <div className="py-1 text-xs text-ink-muted">
      <p>{message} If you installed the snap, allow access with:</p>
      <CopyButton
        text={`sudo snap connect system-glancer:${snapInterface}`}
        isWrapped
        className="mt-1.5 rounded-md bg-raised px-2 py-1 text-ink"
      />
    </div>
  );
}
