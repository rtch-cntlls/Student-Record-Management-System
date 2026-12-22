'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildPaginationItems } from '@/features/records/table-helpers';

export default function LedgerPagination({
  totalCount = 0,
  safePage,
  totalPages,
  onPageChange,
  isPending = false,
  pendingLabel = 'Saving changes…',
  singularLabel = 'record',
  pluralLabel = 'records',
  ariaLabel = 'Pagination',
  showCount = true,
}) {
  const paginationItems = buildPaginationItems(totalPages, safePage);
  const countText =
    totalCount > 0
      ? `${totalCount} ${totalCount === 1 ? singularLabel : pluralLabel}`
      : '';

  return (
    <div className="bg-body-tertiary border-top px-3 px-md-4 py-2 small text-secondary d-flex flex-wrap align-items-center justify-content-between gap-2 rounded-bottom-3">
      <span className="text-nowrap">
        {isPending ? pendingLabel : showCount ? countText : ''}
      </span>

      <nav aria-label={ariaLabel} className="d-flex align-items-center gap-1">
        <button
          type="button"
          className="records-pager-btn"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          aria-label="Previous page"
        >
          <ChevronLeft size={14} />
        </button>

        {paginationItems.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="px-1 text-secondary user-select-none">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === safePage ? 'page' : undefined}
              className={`records-pager-btn ${item === safePage ? 'is-active' : ''}`}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="records-pager-btn"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          aria-label="Next page"
        >
          <ChevronRight size={14} />
        </button>
      </nav>
    </div>
  );
}
