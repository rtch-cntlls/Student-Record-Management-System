'use client';

import {
  formatDate,
  formatTime,
  getInitials,
  getStageBadgeClass,
} from '@/features/records/table-helpers';

export default function ReleaseMobileCard({ row }) {
  const name = row.student_name || 'Unnamed Record';
  const sy = row.student_records?.sy_graduated || '—';
  const stage = row.action_type || 'Released';
  const staffName = row.profiles?.full_name || row.profiles?.email || 'Staff';
  const time = formatTime(row.released_at);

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
            <div className="text-secondary small">SY {sy}</div>
          </div>
        </div>

        <span
          className={`small rounded-pill fw-medium px-2 py-1 flex-shrink-0 ${getStageBadgeClass(stage)}`}
        >
          {stage}
        </span>
      </div>

      <dl className="row g-1 mb-0">
        <dt className="col-5 text-secondary fw-normal">Recipient</dt>
        <dd className="col-7 text-dark fw-medium mb-0 text-break">
          {row.recipient_school || '—'}
        </dd>

        <dt className="col-5 text-secondary fw-normal">Released At</dt>
        <dd className="col-7 text-dark fw-medium mb-0">
          {formatDate(row.released_at)}
          {time ? ` · ${time}` : ''}
        </dd>

        <dt className="col-5 text-secondary fw-normal">Remarks</dt>
        <dd className="col-7 text-dark fw-medium mb-0 text-break">
          {row.remarks || '—'}
        </dd>

        <dt className="col-5 text-secondary fw-normal">Released By</dt>
        <dd className="col-7 text-dark fw-medium mb-0 text-break">
          {staffName}
        </dd>
      </dl>
    </div>
  );
}
