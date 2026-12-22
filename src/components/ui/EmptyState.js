'use client';

export default function LedgerEmptyState({
  hasActiveFilters,
  onReset,
  asRow = false,
  colSpan = 6,
  title = 'No matching records',
  description = 'Try adjusting your search term or active filters.',
  resetLabel = 'Clear filters',
}) {
  const content = (
    <>
      <div className="fw-medium text-dark mb-1">{title}</div>
      <div className="text-secondary small mb-2">{description}</div>
      {hasActiveFilters && onReset && (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={onReset}
        >
          {resetLabel}
        </button>
      )}
    </>
  );

  if (asRow) {
    return (
      <tr>
        <td colSpan={colSpan} className="text-center py-5">
          {content}
        </td>
      </tr>
    );
  }

  return <div className="text-center py-5 px-3">{content}</div>;
}
