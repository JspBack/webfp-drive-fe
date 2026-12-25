import type { StorageUsage } from '../lib/drive';
import { formatBytes } from '../lib/format';

const storagePlanLabels = { free: 'Free', pro: 'Pro', admin: 'Admin' } as const;

export function DriveStorageUsage({
  usage,
  storageFull,
}: {
  usage: StorageUsage;
  storageFull: boolean;
}) {
  const usagePercent =
    usage.limit_bytes > 0
      ? Math.min(100, Math.round((usage.used_bytes / usage.limit_bytes) * 100))
      : 0;

  return (
    <div
      className="mt-6 rounded-lg border-[1.5px] border-ink bg-card px-4 py-4"
      data-testid="storage-usage"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
        <span>
          Storage
          <span
            className="ml-2 normal-case tracking-normal"
            data-testid="storage-usage-text"
          >
            {storagePlanLabels[usage.plan]} plan ·{' '}
            {formatBytes(usage.used_bytes)}
            {usage.limit_bytes > 0
              ? ` of ${formatBytes(usage.limit_bytes)} used`
              : ' used (unlimited)'}
            {storageFull && (
              <span className="ml-2 font-semibold normal-case tracking-normal text-[#b8371c]">
                Storage full
              </span>
            )}
          </span>
        </span>
        <span>
          {usage.file_count} {usage.file_count === 1 ? 'file' : 'files'}
        </span>
      </div>
      {usage.limit_bytes > 0 && (
        <div className="mt-3 h-2 overflow-hidden rounded-full border-[1.5px] border-ink bg-paper">
          <div
            className={`h-full rounded-full transition-all ${
              storageFull ? 'bg-[#b8371c]' : 'bg-accent'
            }`}
            style={{ width: `${usagePercent}%` }}
          />
        </div>
      )}
    </div>
  );
}
