'use client';

import { Archive, Send, Pencil, MoreHorizontal } from 'lucide-react';

export default function StudentRowActions({
  row,
  name,
  status,
  menuOpen,
  isPending,
  onToggleMenu,
  onRelease,
  onEdit,
  onArchive,
}) {
  const canRelease = status !== 'Archived';
  const releaseTooltip =
    status === 'First Release'
      ? 'Process Second Release'
      : status === 'Second Release'
        ? 'Re-issue Form 137'
        : 'Release Form 137';

  return (
    <div className="row-actions position-relative d-inline-flex align-items-center">
      {canRelease && (
        <button
          type="button"
          className="records-tooltip row-action-btn row-action-btn--release btn btn-sm border-0 bg-transparent text-secondary p-1 rounded-2"
          data-tooltip={releaseTooltip}
          aria-label={`${releaseTooltip} for ${name}`}
          disabled={isPending}
          onClick={() => onRelease(row)}
        >
          <Send size={18} />
        </button>
      )}

      <button
        type="button"
        className={`records-tooltip row-action-btn btn btn-sm border-0 bg-transparent text-secondary p-1 rounded-2 ${
          menuOpen ? 'bg-light text-dark' : ''
        }`}
        data-tooltip="More actions"
        aria-label={`More actions for ${name}`}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        disabled={isPending}
        onClick={() => onToggleMenu(row.id)}
      >
        <MoreHorizontal size={18} />
      </button>

      {menuOpen && (
        <div
          className="filter-menu-popover position-absolute end-0 top-100 mt-1 bg-white border rounded-3 p-1 text-start"
          role="menu"
        >
          <button
            type="button"
            role="menuitem"
            className="filter-menu-item w-100 border-0 bg-transparent rounded-2 px-2 py-2 small fw-medium text-body d-flex align-items-center gap-2"
            disabled={isPending}
            onClick={() => onEdit(row)}
          >
            <Pencil size={14} className="text-secondary" />
            <span>Edit record</span>
          </button>

          {status !== 'Archived' && (
            <button
              type="button"
              role="menuitem"
              className="filter-menu-item w-100 border-0 bg-transparent rounded-2 px-2 py-2 small fw-medium text-body d-flex align-items-center gap-2"
              disabled={isPending}
              onClick={() => onArchive(row.id)}
            >
              <Archive size={14} className="text-secondary" />
              <span>Archive record</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
