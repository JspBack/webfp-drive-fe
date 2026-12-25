import type { HTMLAttributes, RefObject } from 'react';
import { UploadIcon } from '../components/icons';

type DriveUploadProps = {
  currentName: string;
  folderId: string | undefined;
  hover: string | null;
  storageFull: boolean;
  uploading: number;
  uploadZone: Pick<
    HTMLAttributes<HTMLElement>,
    'onDragOver' | 'onDragLeave' | 'onDrop'
  >;
  inputRef: RefObject<HTMLInputElement | null>;
  handleUpload: (
    files: FileList,
    destination: string | null,
    asFolder?: boolean,
  ) => Promise<void>;
};

export function DriveUpload({
  currentName,
  folderId,
  hover,
  storageFull,
  uploading,
  uploadZone,
  inputRef,
  handleUpload,
}: DriveUploadProps) {
  return (
    <>
      <button
        className={`mt-6 flex w-full flex-wrap items-center justify-between gap-4 rounded-lg border-[1.5px] border-dashed px-5 py-4 text-left transition ${
          hover === 'upload'
            ? 'border-ink bg-card shadow-[4px_4px_0_#e04a2a]'
            : 'border-[#b9b19e] hover:border-ink hover:bg-card'
        }`}
        aria-disabled={storageFull || uploading > 0}
        onClick={() => {
          if (!storageFull && uploading === 0) inputRef.current?.click();
        }}
        type="button"
        {...uploadZone}
      >
        <span className="flex items-center gap-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded border-[1.5px] border-ink bg-card text-ink">
            <UploadIcon className="size-4.5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink">
              Drag and drop files here
            </span>
            {storageFull ? (
              <span className="mt-0.5 block text-sm font-medium text-[#8e2a1d]">
                Storage is full — delete files to upload more.
              </span>
            ) : (
              <span className="mt-0.5 block text-[13px] text-muted">
                or{' '}
                <span className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-2">
                  browse your device
                </span>
                {' — uploads go into '}
                <span className="font-semibold text-ink">{currentName}</span>
              </span>
            )}
          </span>
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          {storageFull ? 'Full' : 'Drop / Browse'}
        </span>
      </button>

      <input
        className="hidden"
        multiple
        onChange={(event) => {
          const chosen = event.target.files;
          if (chosen && chosen.length > 0)
            void handleUpload(chosen, folderId ?? null);
          event.target.value = '';
        }}
        ref={inputRef}
        type="file"
      />
    </>
  );
}
