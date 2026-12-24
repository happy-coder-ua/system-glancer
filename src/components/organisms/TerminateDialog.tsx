import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { getProcessName } from '@/services/processes';
import type { ProcessSnapshot } from '@/types/system';

interface TerminateDialogProps {
  process: ProcessSnapshot;
  onCancel: () => void;
  onConfirm: () => void;
}

export function TerminateDialog({ process, onCancel, onConfirm }: TerminateDialogProps): ReactElement {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="terminate-title"
      className="m-auto w-full max-w-md rounded-xl border border-line bg-panel p-5 text-ink shadow-overlay backdrop:bg-black/50"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <h2 id="terminate-title" className="text-base font-semibold break-words">{t.terminate.title(getProcessName(process.command))}</h2>
      <p className="mt-1 text-ink-muted">{t.terminate.details(process.pid, process.user)}</p>
      <p className="mt-3 line-clamp-3 rounded-md bg-raised px-2.5 py-1.5 font-mono text-xs break-all text-ink-muted">{process.commandLine}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" autoFocus className="h-8 rounded-lg border border-line px-3.5 font-medium hover:bg-raised" onClick={onCancel}>
          {t.terminate.cancel}
        </button>
        <button type="button" className="h-8 rounded-lg bg-[#c62f30] px-3.5 font-medium text-white hover:bg-[#b02627]" onClick={onConfirm}>
          {t.terminate.confirm}
        </button>
      </div>
    </dialog>
  );
}
