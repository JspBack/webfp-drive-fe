import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FolderIcon, ShareIcon, Spinner, TrashIcon } from '../components/icons';
import { KebabMenu } from '../components/KebabMenu';
import type { ShareTarget } from '../lib/drive';
import { type DriveFile, type DriveFolder, downloadFile } from '../lib/drive';
import { messageOf } from '../lib/errors';
import { formatBytes, formatDate } from '../lib/format';
import type { useDriveTransfers } from './use-drive-transfers';

export type DeleteTarget = {
  kind: 'file' | 'folder';
  id: string;
  name: string;
};

function fileBadge(file: DriveFile): { label: string; tone: string } {
  const mime = file.content_type.toLowerCase();
  const extension = file.filename.split('.').pop()?.toLowerCase() ?? '';
  const label =
    extension.length > 0 && extension.length <= 4
      ? extension.toUpperCase()
      : 'FILE';

  if (mime === 'application/pdf' || extension === 'pdf')
    return { label: 'PDF', tone: 'border-ink bg-cobalt text-white' };
  if (
    mime.startsWith('image/') ||
    /^(png|jpe?g|gif|svg|webp|heic|avif)$/.test(extension)
  )
    return {
      label: label === 'FILE' ? 'IMG' : label,
      tone: 'border-ink bg-accent text-white',
    };
  if (mime.startsWith('video/') || /^(mp4|mov|webm|mkv)$/.test(extension))
    return {
      label: label === 'FILE' ? 'VID' : label,
      tone: 'border-ink bg-cobalt text-white',
    };
  if (mime.startsWith('audio/') || /^(mp3|wav|flac|m4a|ogg)$/.test(extension))
    return {
      label: label === 'FILE' ? 'AUD' : label,
      tone: 'border-ink bg-olive text-white',
    };
  if (/^(zip|7z|rar|gz|tar|bz2)$/.test(extension))
    return { label: 'ZIP', tone: 'border-ink bg-ink text-paper' };
  if (
    /spreadsheet|excel|\/csv/.test(mime) ||
    /^(xls[xm]?|ods|csv|tsv)$/.test(extension)
  )
    return {
      label: label === 'FILE' ? 'SHEET' : label,
      tone: 'border-ink bg-olive text-white',
    };
  if (/presentation|powerpoint/.test(mime) || /^(pptx?|odp)$/.test(extension))
    return {
      label: label === 'FILE' ? 'PPT' : label,
      tone: 'border-ink bg-ochre text-ink',
    };
  if (
    mime.startsWith('text/') ||
    /wordprocessing|msword/.test(mime) ||
    /^(docx?|odt|rtf|txt|md)$/.test(extension)
  )
    return {
      label: label === 'FILE' ? 'DOC' : label,
      tone: 'border-ink bg-cobalt text-white',
    };
  return { label: 'FILE', tone: 'border-ink bg-ink text-paper' };
}

type GridProps = {
  loading: boolean;
  folders: DriveFolder[];
  files: DriveFile[];
  transfers: ReturnType<typeof useDriveTransfers>;
  selectionBox: (
    kind: DeleteTarget['kind'],
    id: string,
    name: string,
  ) => ReactNode;
  setDeleteTarget: (target: DeleteTarget) => void;
  setShareTarget: (target: ShareTarget) => void;
  setError: (message: string) => void;
};

export function DriveGrid({
  loading,
  folders,
  files,
  transfers,
  selectionBox,
  setDeleteTarget,
  setShareTarget,
  setError,
}: GridProps) {
  const { hover, gridZone, folderTileProps, fileTileProps } = transfers;
  const isEmpty = folders.length === 0 && files.length === 0;

  return (
    <div
      className={`mt-6 rounded-lg transition ${
        hover === 'grid'
          ? 'outline-2 outline-dashed outline-offset-8 outline-accent'
          : ''
      }`}
      {...gridZone}
    >
      {loading ? (
        <div className="grid min-h-52 place-items-center text-accent">
          <Spinner className="size-7" />
        </div>
      ) : isEmpty ? (
        <div className="grid min-h-52 place-items-center rounded-lg border-[1.5px] border-dashed border-[#b9b19e] px-4 text-center">
          <div>
            <span className="mx-auto grid size-11 place-items-center rounded border-[1.5px] border-ink bg-card text-ink">
              <FolderIcon className="size-5" />
            </span>
            <p className="mt-4 font-serif text-xl font-medium text-ink">
              This folder is empty
            </p>
            <p className="mt-1 text-sm text-muted">
              Drop files here, create a folder, or drag an item in from
              somewhere else.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {folders.map((folder) => {
            const { zone, root } = folderTileProps(folder);
            const highlighted = hover === folder.id;
            return (
              <div
                className={`group relative flex min-h-[150px] flex-col rounded-lg border-[1.5px] border-ink bg-card p-4 transition duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#171614] ${
                  highlighted ? 'shadow-[4px_4px_0_#e04a2a]' : ''
                }`}
                key={folder.id}
                {...root}
                {...zone}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-8 place-items-center rounded border-[1.5px] border-ink bg-ochre font-mono text-[10px] font-bold tracking-[0.02em] text-ink">
                    DIR
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selectionBox('folder', folder.id, folder.name)}
                    <KebabMenu
                      actions={[
                        {
                          label: 'Share as ZIP',
                          icon: <ShareIcon className="size-4" />,
                          onSelect: () =>
                            setShareTarget({
                              kind: 'folder',
                              id: folder.id,
                              name: folder.name,
                            }),
                        },
                        {
                          label: 'Delete',
                          danger: true,
                          icon: <TrashIcon className="size-4" />,
                          onSelect: () =>
                            setDeleteTarget({
                              kind: 'folder',
                              id: folder.id,
                              name: folder.name,
                            }),
                        },
                      ]}
                      label={`Actions for folder ${folder.name}`}
                    />
                  </div>
                </div>
                <Link
                  className="mt-auto block rounded-sm pt-4 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  to={`/f/${folder.id}`}
                >
                  <p className="truncate text-sm font-semibold leading-snug text-ink">
                    {folder.name}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-muted">
                    Folder · {formatDate(folder.created_at)}
                  </p>
                </Link>
              </div>
            );
          })}

          {files.map((file) => {
            const badge = fileBadge(file);
            return (
              <div
                className="group relative flex min-h-[150px] flex-col rounded-lg border-[1.5px] border-ink bg-card p-4 transition duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#171614]"
                key={file.id}
                {...fileTileProps(file)}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`grid size-8 place-items-center rounded border-[1.5px] font-mono text-[10px] font-bold tracking-[0.02em] ${badge.tone}`}
                  >
                    {badge.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selectionBox('file', file.id, file.filename)}
                    <KebabMenu
                      actions={[
                        {
                          label: 'Share',
                          icon: <ShareIcon className="size-4" />,
                          onSelect: () =>
                            setShareTarget({
                              kind: 'file',
                              id: file.id,
                              name: file.filename,
                            }),
                        },
                        {
                          label: 'Delete',
                          danger: true,
                          icon: <TrashIcon className="size-4" />,
                          onSelect: () =>
                            setDeleteTarget({
                              kind: 'file',
                              id: file.id,
                              name: file.filename,
                            }),
                        },
                      ]}
                      label={`Actions for file ${file.filename}`}
                    />
                  </div>
                </div>
                <button
                  className="mt-auto block w-full rounded-sm pt-4 text-left focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  onClick={() =>
                    void downloadFile(file).catch((cause: unknown) =>
                      setError(messageOf(cause, 'Download failed.')),
                    )
                  }
                  title={`Download ${file.filename}`}
                  type="button"
                >
                  <span className="block truncate text-sm font-semibold leading-snug text-ink">
                    {file.filename}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted">
                    {formatBytes(file.size_bytes)} ·{' '}
                    {formatDate(file.created_at)}
                    {file.status !== 'ready' && (
                      <span className="rounded border border-ink px-1.5 py-px font-mono text-[10px] font-semibold uppercase tracking-wide text-muted">
                        {file.status}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
