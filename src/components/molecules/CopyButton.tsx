import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { useI18n } from '@/i18n/I18nProvider';

interface CopyButtonProps {
  text: string;
  /** Wraps long text instead of cutting it off. */
  isWrapped?: boolean;
  className?: string;
}

/** Shows a piece of text and copies it to the clipboard when clicked. */
export function CopyButton({ text, isWrapped = false, className = '' }: CopyButtonProps): ReactElement {
  const { t } = useI18n();
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) {
      return undefined;
    }

    const timerId = window.setTimeout(() => setIsCopied(false), 1500);
    return () => window.clearTimeout(timerId);
  }, [isCopied]);

  const onCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };

  return (
    <button
      type="button"
      title={isCopied ? t.copied : t.copy(text)}
      className={`group inline-flex max-w-full items-center gap-1 rounded-sm text-left font-mono hover:text-ink ${className}`}
      onClick={() => {
        void onCopy();
      }}
    >
      <span className={isWrapped ? 'break-words min-w-0' : 'truncate'}>{text}</span>
      <Icon
        name={isCopied ? 'check' : 'copy'}
        className={`size-3 ${isCopied ? 'text-cpu' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}
      />
    </button>
  );
}
