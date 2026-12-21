'use client';

export default function StudentTableEmptyState({
  hasActiveFilters,
  onReset,
  asRow = true,
}) {
  const content = (
    <>
      <div className="fw-medium text-dark mb-1">No matching records</div>
      <div className="text-secondary small mb-2">
        Try adjusting your search term or active filters.
      </div>
      {hasActiveFilters && (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={onReset}
        >
          Clear filters
        </button>
      )}
    </>
  );

  if (!asRow) {
    return <div className="text-center py-5 px-3">{content}</div>;
  }

  return (
    <tr>
      <td colSpan={6} className="text-center py-5">
        {content}
      </td>
    </tr>
  );
}
