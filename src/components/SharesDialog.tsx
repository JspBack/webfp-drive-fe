import { useEffect, useState } from 'react';

import type { ShareListItem } from '../lib/drive';
import { listShares, revokeShare } from '../lib/drive';
import { messageOf } from '../lib/errors';
import { formatDate } from '../lib/format';
import { Modal } from './dialogs';
import { CopyIcon, LinkIcon, Spinner, TrashIcon } from './icons';

export function SharesDialog({ onClose }: { onClose: () => void }) {
  const [shares, setShares] = useState<ShareListItem[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      try {
        const items = await listShares();
        if (cancelled) return;
        setShares(items);
        if (items.some((item) => item.status === 'preparing')) {
          timer = setTimeout(() => void load(), 3000);
        }
      } catch (cause) {
        if (cancelled) return;
        setShares((previous) => previous ?? []);
        setError(messageOf(cause, 'Unable to load your share links.'));
      }
    }
    void load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  async function copy(share: ShareListItem) {
    try {
      await navigator.clipboard.writeText(share.url);
      setCopiedId(share.id);
      setTimeout(
        () => setCopiedId((id) => (id === share.id ? null : id)),
        2_000,
      );
    } catch {
      setError('Copy failed — select the link and copy it manually.');
    }
  }

  async function revoke(share: ShareListItem) {
    setBusyId(share.id);
    setError('');
    try {
      await revokeShare(share.id);
      setShares((items) =>
        (items ?? []).filter((item) => item.id !== share.id),
      );
    } catch (cause) {
      setError(messageOf(cause, 'Unable to revoke that share link.'));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Modal
      description="Active links you have created. Revoking a link disables it immediately."
      onClose={onClose}
      title="Share links"
      footer={
        <button className="ui-btn" onClick={onClose} type="button">
          Close
        </button>
      }
    >
      {error && (
        <p className="ui-alert mt-4" role="alert">
          {error}
        </p>
      )}
      <div className="mt-5 max-h-[55vh] overflow-y-auto pr-1">
        {shares === null ? (
          <div className="grid min-h-32 place-items-center text-accent">
            <Spinner className="size-6" />
          </div>
        ) : shares.length === 0 ? (
          <div className="grid min-h-32 place-items-center rounded-lg border-[1.5px] border-dashed border-[#b9b19e] px-4 text-center">
            <div>
              <span className="mx-auto grid size-11 place-items-center rounded border-[1.5px] border-ink bg-paper text-ink">
                <LinkIcon className="size-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">
                No active share links
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">
                Create one from a file or folder actions menu.
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-3" data-testid="share-list">
            {shares.map((share) => (
              <li
                className="rounded-lg border-[1.5px] border-ink bg-card p-4"
                data-testid="share-row"
                key={share.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {share.filename}
                    </p>
                    <p className="mt-1 font-mono text-[11px] leading-5 text-muted">
                      {share.status === 'ready'
                        ? `Expires ${formatDate(share.expires_at)} · `
                        : ''}
                      {share.download_count}{' '}
                      {share.download_count === 1 ? 'download' : 'downloads'}
                      {share.max_downloads > 0
                        ? ` of ${share.max_downloads}`
                        : ''}
                      {share.has_password ? ' · password protected' : ''}
                    </p>
                  </div>
                  <span className="shrink-0 rounded border border-ink bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-muted">
                    {share.status === 'preparing'
                      ? 'Preparing ZIP'
                      : share.status === 'failed'
                        ? 'ZIP failed'
                        : 'Ready'}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  {share.url ? (
                    <>
                      <input
                        aria-label={`Share link for ${share.filename}`}
                        className="h-10 min-w-0 flex-1 rounded-md border-[1.5px] border-line bg-paper px-3 text-xs text-ink outline-none transition focus:border-ink"
                        onFocus={(event) => event.currentTarget.select()}
                        readOnly
                        value={share.url}
                      />
                      <button
                        className="ui-btn ui-btn-sm h-10 px-3 text-xs"
                        onClick={() => void copy(share)}
                        type="button"
                      >
                        <CopyIcon className="size-3.5" />
                        {copiedId === share.id ? 'Copied' : 'Copy'}
                      </button>
                    </>
                  ) : (
                    <p className="flex-1 self-center text-xs text-muted">
                      {share.status === 'failed'
                        ? 'Could not prepare this ZIP. Create a new share to retry.'
                        : 'The download link will appear when the ZIP is ready.'}
                    </p>
                  )}
                  <button
                    className="inline-flex h-10 items-center gap-1.5 rounded-md border-[1.5px] border-[#c0392b] bg-card px-3 text-xs font-semibold text-[#8e2a1d] transition hover:bg-[#fbe9e4] disabled:opacity-60"
                    disabled={busyId === share.id}
                    onClick={() => void revoke(share)}
                    type="button"
                  >
                    {busyId === share.id ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      <TrashIcon className="size-3.5" />
                    )}
                    Revoke
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
