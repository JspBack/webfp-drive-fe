import { Fragment } from 'react';
import { Link } from 'react-router-dom';

import {
  FolderIcon,
  PlusIcon,
  ShareIcon,
  UploadIcon,
} from '../components/icons';
import { type DriveFolder } from '../lib/drive';

type DropZone = Pick<
  React.HTMLAttributes<HTMLElement>,
  'onDragOver' | 'onDragLeave' | 'onDrop'
>;

export function DriveHeader({
  email,
  signOut,
}: {
  email?: string;
  signOut: () => Promise<void>;
}) {
  return (
    <header className="sticky top-0 z-30 border-b-[1.5px] border-ink bg-paper">
      <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-4 px-7">
        <Link className="inline-flex items-center gap-2.5" to="/">
          <span className="grid size-[30px] place-items-center rounded bg-ink font-mono text-[13px] font-bold text-paper">
            W
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            WebFP Drive
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs text-muted sm:inline">
            {email || '…'}
          </span>
          <button
            className="ui-btn ui-btn-quiet ui-btn-sm"
            onClick={() => void signOut()}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="size-4"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                d="M8.333 5.833V4.167A1.667 1.667 0 0 1 10 2.5h5.833A1.667 1.667 0 0 1 17.5 4.167v11.666a1.667 1.667 0 0 1-1.667 1.667H10a1.667 1.667 0 0 1-1.667-1.667v-1.666M12.5 10H2.5m0 0 3.333-3.333M2.5 10l3.333 3.333"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}

type DriveToolbarProps = {
  chain: DriveFolder[];
  currentName: string;
  hover: string | null;
  rootZone: DropZone;
  storageFull: boolean;
  uploading: number;
  onRefresh: () => void;
  onShares: () => void;
  onNewFolder: () => void;
  onImportFolder: () => void;
  onUpload: () => void;
};

export function DriveToolbar({
  chain,
  currentName,
  hover,
  rootZone,
  storageFull,
  uploading,
  onRefresh,
  onShares,
  onNewFolder,
  onImportFolder,
  onUpload,
}: DriveToolbarProps) {
  return (
    <>
      <nav
        aria-label="Folder path"
        className="flex min-w-0 flex-wrap items-center gap-2 font-mono text-xs text-muted"
      >
        <Link
          className={`rounded-sm transition ${
            'home-crumb' === hover
              ? 'text-accent-dark underline decoration-accent decoration-2 underline-offset-4'
              : 'hover:text-ink'
          }`}
          to="/"
          {...rootZone}
        >
          Home
        </Link>
        {chain.slice(0, -1).map((crumb) => (
          <Fragment key={crumb.id}>
            <span className="text-[#b3ab99]">/</span>
            <Link
              className="rounded-sm transition hover:text-ink"
              to={`/f/${crumb.id}`}
            >
              {crumb.name}
            </Link>
          </Fragment>
        ))}
        {chain.length > 0 && (
          <>
            <span className="text-[#b3ab99]">/</span>
            <span className="max-w-64 truncate border-b-[1.5px] border-accent pb-0.5 text-ink">
              {currentName}
            </span>
          </>
        )}
      </nav>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button className="ui-btn" onClick={onNewFolder} type="button">
          <PlusIcon className="size-4" />
          New folder
        </button>
        <button
          className="ui-btn"
          disabled={storageFull || uploading > 0}
          onClick={onImportFolder}
          type="button"
        >
          <FolderIcon className="size-4" />
          Import folders
        </button>
        <button className="ui-btn" onClick={onShares} type="button">
          <ShareIcon className="size-4" />
          Share links
        </button>
        <button className="ui-btn" onClick={onRefresh} type="button">
          Refresh
        </button>
        <button
          className="ui-btn ui-btn-accent ml-auto"
          disabled={storageFull || uploading > 0}
          onClick={onUpload}
          title={storageFull ? 'Storage is full' : undefined}
          type="button"
        >
          <UploadIcon className="size-4" />
          Upload files
        </button>
      </div>
    </>
  );
}
