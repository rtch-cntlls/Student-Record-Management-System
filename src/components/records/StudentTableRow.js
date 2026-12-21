'use client';

import { ArrowUpRight } from 'lucide-react';
import {
  formatDate,
  getInitials,
  getStatusBadgeClass,
} from '@/features/records/table-helpers';
import StudentRowActions from './StudentRowActions';

export default function StudentTableRow({
  row,
  variant = 'row',
  menuOpen,
  isPending,
  onToggleMenu,
  onRelease,
  onEdit,
  onArchive,
}) {
  const name = row.full_name || 'Unnamed Record';
  const status = row.status || 'Pending';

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

  const actions = (
    <StudentRowActions
      row={row}
      name={name}
      status={status}
      menuOpen={menuOpen}
      isPending={isPending}
      onToggleMenu={onToggleMenu}
      onRelease={onRelease}
      onEdit={onEdit}
      onArchive={onArchive}
    />
  );

  if (variant === 'card') {
    return (
      <div className="p-3 border-bottom small">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span
              className="student-badge rounded-pill bg-success-subtle border-0 text-dark fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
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

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <span
              className={`small rounded-pill fw-medium px-2 py-1 ${getStatusBadgeClass(status)}`}
            >
              {status}
            </span>
            {actions}
          </div>
        </div>

        <dl className="row g-1 mb-0">
          <dt className="col-5 text-secondary fw-normal">SY Graduated</dt>
          <dd className="col-7 text-dark fw-medium mb-0">
            {row.sy_graduated || '—'}
          </dd>

          <dt className="col-5 text-secondary fw-normal">Form 137</dt>
          <dd className="col-7 mb-0">{fileLink}</dd>

          <dt className="col-5 text-secondary fw-normal">Updated</dt>
          <dd className="col-7 text-dark fw-medium mb-0">
            {formatDate(row.updated_at || row.created_at)}
          </dd>
        </dl>
      </div>
    );
  }

  return (
    <tr>
      <td className="ps-4 py-2">
        <div className="d-flex align-items-center gap-3">
          <span
            className="student-badge rounded-pill bg-success-subtle border-0 text-dark fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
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

      <td className="pe-4 py-2 text-end text-nowrap">{actions}</td>
    </tr>
  );
}
