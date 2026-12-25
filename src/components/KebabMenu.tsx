import { type ReactNode, useEffect, useRef, useState } from 'react';

import { MoreIcon } from './icons';

export type MenuAction = {
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
};

export function KebabMenu({
  actions,
  label,
}: {
  actions: MenuAction[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="grid size-8 place-items-center rounded-md text-muted transition hover:bg-paper hover:text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        type="button"
      >
        <MoreIcon className="size-4.5" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-md border-[1.5px] border-ink bg-card py-1 shadow-[3px_3px_0_#171614]"
          role="menu"
        >
          {actions.map((action) => (
            <button
              key={action.label}
              className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium transition ${
                action.danger
                  ? 'text-[#b8371c] hover:bg-[#fbe9e4]'
                  : 'text-ink hover:bg-paper'
              }`}
              onClick={(event) => {
                event.stopPropagation();
                setOpen(false);
                action.onSelect();
              }}
              role="menuitem"
              type="button"
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
