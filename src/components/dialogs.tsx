import { type FormEvent, type ReactNode, useEffect, useState } from 'react';

import { createFolderBatch } from '../lib/drive-batches';
import { messageOf } from '../lib/errors';
import { PlusIcon, Spinner, TrashIcon, XIcon } from './icons';

export function Modal({
  title,
  description,
  onClose,
  children,
  footer,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div className="absolute inset-0 bg-ink/40" />
      <div aria-labelledby="modal-title" className="ui-modal" role="dialog">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="font-serif text-2xl font-medium leading-tight tracking-[-0.02em] text-ink"
              id="modal-title"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
            )}
          </div>
          <button
            aria-label="Close"
            className="-mr-1.5 -mt-1.5 grid size-9 shrink-0 place-items-center rounded-md text-muted transition hover:bg-paper hover:text-ink"
            onClick={onClose}
            type="button"
          >
            <XIcon className="size-5" />
          </button>
        </div>
        {children}
        {footer && (
          <div className="mt-6 flex justify-end gap-2.5">{footer}</div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (cause) {
      setError(messageOf(cause, 'Something went wrong.'));
      setBusy(false);
      return;
    }
    setBusy(false);
    onClose();
  }

  return (
    <Modal
      description={message}
      footer={
        <>
          <button
            className="ui-btn"
            disabled={busy}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="ui-btn ui-btn-accent"
            disabled={busy}
            onClick={() => void confirm()}
            type="button"
          >
            {busy ? <Spinner /> : <TrashIcon className="size-4" />}
            {confirmLabel}
          </button>
        </>
      }
      onClose={onClose}
      title={title}
    >
      {error && (
        <p className="ui-alert mt-4" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}

export function NewFolderDialog({
  defaultParentId,
  onCreated,
  onClose,
}: {
  defaultParentId: string | null;
  onCreated: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Folder name is required.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const [result] = await createFolderBatch([
        { name: trimmed, parent_id: defaultParentId },
      ]);
      if (result.error) throw new Error(result.error);
    } catch (cause) {
      setError(messageOf(cause, 'Unable to create the folder.'));
      setBusy(false);
      return;
    }
    setBusy(false);
    onCreated();
    onClose();
  }

  return (
    <Modal
      footer={
        <>
          <button className="ui-btn" onClick={onClose} type="button">
            Cancel
          </button>
          <button
            className="ui-btn ui-btn-solid"
            disabled={busy}
            form="new-folder-form"
            type="submit"
          >
            {busy ? <Spinner /> : <PlusIcon className="size-4" />}
            Create
          </button>
        </>
      }
      onClose={onClose}
      title="New folder"
    >
      <form
        className="mt-5"
        id="new-folder-form"
        onSubmit={(event) => void submit(event)}
      >
        <label className="ui-label" htmlFor="folder-name">
          Folder name
        </label>
        <input
          autoFocus
          className="ui-field mt-2"
          id="folder-name"
          onChange={(event) => setName(event.target.value)}
          placeholder="Design assets"
          value={name}
        />
        {error && (
          <p className="ui-alert mt-3" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
