import type { ReactElement, ReactNode } from 'react';

interface PanelProps {
  title: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Panel({ title, aside, className = '', children }: PanelProps): ReactElement {
  return (
    <section aria-label={title} className={`rounded-xl border border-line bg-panel px-4 py-2.5 ${className}`}>
      <div className="mb-1.5 flex min-h-5 items-baseline justify-between gap-4">
        <h2 className="shrink-0 font-semibold text-ink">{title}</h2>
        {aside ? <div className="min-w-0 truncate text-xs text-ink-dim">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
