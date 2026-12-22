'use client';

import { ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  formatDate,
  getInitials,
  getStatusBadgeClass,
} from '@/features/records/table-helpers';

export default function ArchiveTableRow({
  row,
  variant = 'row',
  isPending,
  onRestore,
}) {
  const name = row.full_name || 'Unnamed Record';
  const status = row.status || 'Archived';

  const fileLink = row.form_137_url ? (
    <a
      href={row.form_137_url}
      target="_blank"
      rel="noopener noreferrer"
      className="records-tooltip link-success fw-medium text-decoration-none d-inline-flex align-items-center gap-1"
      data-tooltip="Open Form 137 file"
      aria-label={`Open Form 137 file for ${name}`}
    >
      <span>Open file</span>
      <ArrowUpRight size={14} />
    </a>
  ) : (
    <span className="text-secondary small">Not uploaded</span>
  );

  const restoreBtn = onRestore ? (
    <button
      type="button"
      className="btn btn-sm btn-outline-secondary rounded-3 px-2 py-1 d-inline-flex align-items-center gap-1"
      disabled={isPending}
      onClick={() => onRestore(row.id)}
      aria-label={`Restore ${name}`}
    >
      <RotateCcw size={14} />
      <span>Restore</span>
    </button>
  ) : null;

  if (variant === 'card') {
    return (
      <div className="p-3 border-bottom small">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span
              className="student-badge rounded-pill bg-secondary border-0 text-white fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
              aria-hidden="true"
            >
              {getInitials(name)}
            </span>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate">{name}</div>
              <div className="text-secondary small">
                Logged {formatDate(row.created_at)}
              </div>
            </div>
          </div>

          <span
            className={`small rounded-pill fw-medium px-2 py-1 flex-shrink-0 ${getStatusBadgeClass(status)}`}
          >
            {status}
          </span>
        </div>

        <dl className="row g-1 mb-2">
          <dt className="col-5 text-secondary fw-normal">SY Graduated</dt>
          <dd className="col-7 text-dark fw-medium mb-0">
            {row.sy_graduated || '—'}
          </dd>

          <dt className="col-5 text-secondary fw-normal">Form 137</dt>
          <dd className="col-7 mb-0">{fileLink}</dd>

          <dt className="col-5 text-secondary fw-normal">Archived</dt>
          <dd className="col-7 text-dark fw-medium mb-0">
            {formatDate(row.updated_at || row.created_at)}
          </dd>
        </dl>

        {restoreBtn && <div className="d-flex justify-content-end">{restoreBtn}</div>}
      </div>
    );
  }

  return (
    <tr>
      <td className="ps-4 py-2">
        <div className="d-flex align-items-center gap-3">
          <span
            className="student-badge rounded-pill bg-secondary border-0 text-white fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
            aria-hidden="true"
          >
            {getInitials(name)}
          </span>
          <div className="min-w-0">
            <div className="fw-bold text-dark text-truncate">{name}</div>
            <div className="text-secondary small">
              Logged {formatDate(row.created_at)}
            </div>
          </div>
        </div>
      </td>

      <td className="py-2 text-dark fw-medium text-nowrap">
        {row.sy_graduated || '—'}
      </td>

      <td className="py-2 text-nowrap">{fileLink}</td>

      <td className="py-2 text-nowrap">
        <span
          className={`small rounded-pill fw-medium px-2 py-1 ${getStatusBadgeClass(status)}`}
        >
          {status}
        </span>
      </td>

      <td className="py-2 text-dark fw-medium text-nowrap">
        {formatDate(row.updated_at || row.created_at)}
      </td>

      <td className="pe-4 py-2 text-end text-nowrap">{restoreBtn}</td>
    </tr>
  );
}
