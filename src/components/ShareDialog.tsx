import { type FormEvent, useState } from 'react';

import type { ShareLink, ShareTarget } from '../lib/drive';
import { createShare } from '../lib/drive';
import { messageOf } from '../lib/errors';
import { Modal } from './dialogs';
import { CopyIcon, LinkIcon, ShareIcon, Spinner } from './icons';

const EXPIRY_CHOICES = [
  { value: '1h', label: 'In 1 hour', hours: 1 },
  { value: '24h', label: 'In 24 hours', hours: 24 },
  { value: '7d', label: 'In 7 days', hours: 24 * 7 },
  { value: '30d', label: 'In 30 days', hours: 24 * 30 },
] as const;

export function ShareDialog({
  target,
  openShares,
  onClose,
}: {
  target: ShareTarget;
  openShares: () => void;
  onClose: () => void;
}) {
  const [expiry, setExpiry] = useState<string>('24h');
  const [maxDownloads, setMaxDownloads] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [share, setShare] = useState<ShareLink | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const choice =
      EXPIRY_CHOICES.find((item) => item.value === expiry) ?? EXPIRY_CHOICES[1];
    const trimmedMax = maxDownloads.trim();
    let max: number | undefined;
    if (trimmedMax) {
      const parsed = Number(trimmedMax);
      if (!Number.isInteger(parsed) || parsed <= 0) {
        setError('Maximum downloads must be a positive whole number.');
        return;
      }
      max = parsed;
    }
    setBusy(true);
    setError('');
    try {
      const created = await createShare(target, {
        expiresAt: new Date(
          Date.now() + choice.hours * 3_600_000,
        ).toISOString(),
        maxDownloads: max,
        password: password || undefined,
      });
      setShare(created);
    } catch (cause) {
      setError(messageOf(cause, 'Unable to create the share link.'));
    }
    setBusy(false);
  }

  async function copyLink() {
    if (!share) return;
    try {
      await navigator.clipboard.writeText(share.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2_000);
    } catch {
      setError('Copy failed — select the link and copy it manually.');
    }
  }

  if (share?.status === 'preparing') {
    return (
      <Modal
        description={`The ZIP snapshot of “${target.name}” is being prepared. We’ll email you the link when it’s ready. The expiry period starts after the email is sent.`}
        footer={
          <button
            className="ui-btn ui-btn-solid"
            onClick={openShares}
            type="button"
          >
            View share links
          </button>
        }
        onClose={onClose}
        title="Preparing ZIP"
      />
    );
  }

  if (share) {
    return (
      <Modal onClose={onClose} title="Share link created">
        <div className="mt-5 rounded-lg border-[1.5px] border-ink bg-paper p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <LinkIcon className="size-4 text-accent-dark" />
            Anyone with the link can download “{target.name}”
          </div>
          <p className="mt-2 font-mono text-[11px] text-muted">
            Expires {new Date(share.expires_at).toLocaleString()}
          </p>
        </div>
        <label className="ui-label mt-4" htmlFor="share-url">
          Link
        </label>
        <div className="mt-2 flex gap-2">
          <input
            className="h-11 min-w-0 flex-1 rounded-md border-[1.5px] border-line bg-card px-3 text-sm text-ink outline-none transition focus:border-ink"
            id="share-url"
            onFocus={(event) => event.currentTarget.select()}
            readOnly
            value={share.url}
          />
          <button
            className="ui-btn ui-btn-solid h-11 px-4"
            onClick={() => void copyLink()}
            type="button"
          >
            {copied ? (
              'Copied'
            ) : (
              <>
                <CopyIcon className="size-4" />
                Copy
              </>
            )}
          </button>
        </div>
        {error && (
          <p className="ui-alert mt-3" role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end">
          <button className="ui-btn" onClick={onClose} type="button">
            Done
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      description={
        target.kind === 'folder'
          ? `Create a downloadable ZIP snapshot of “${target.name}”.`
          : `Create a link that lets anyone download “${target.name}”.`
      }
      onClose={onClose}
      title={target.kind === 'folder' ? 'Share folder as ZIP' : 'Share file'}
    >
      <form className="mt-5 space-y-4" onSubmit={(event) => void submit(event)}>
        <div>
          <label className="ui-label" htmlFor="share-expiry">
            Link expires
          </label>
          <select
            className="ui-field mt-2"
            id="share-expiry"
            onChange={(event) => setExpiry(event.target.value)}
            value={expiry}
          >
            {EXPIRY_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="ui-label" htmlFor="share-max">
            Maximum downloads{' '}
            <span className="font-normal normal-case tracking-normal">
              (optional)
            </span>
          </label>
          <input
            className="ui-field mt-2"
            id="share-max"
            min="1"
            onChange={(event) => setMaxDownloads(event.target.value)}
            placeholder="Unlimited"
            type="number"
            value={maxDownloads}
          />
        </div>
        <div>
          <label className="ui-label" htmlFor="share-password">
            Password{' '}
            <span className="font-normal normal-case tracking-normal">
              (optional)
            </span>
          </label>
          <input
            className="ui-field mt-2"
            id="share-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Require a password to download"
            type="password"
            value={password}
          />
        </div>
        {error && (
          <p className="ui-alert" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2.5 pt-1">
          <button className="ui-btn" onClick={onClose} type="button">
            Cancel
          </button>
          <button className="ui-btn ui-btn-solid" disabled={busy} type="submit">
            {busy ? <Spinner /> : <ShareIcon className="size-4" />}
            Create link
          </button>
        </div>
      </form>
    </Modal>
  );
}
