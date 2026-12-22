'use client';

import {
  formatDate,
  formatTime,
  getInitials,
  getStageBadgeClass,
} from '@/features/records/table-helpers';

export default function ReleaseTableRow({ row }) {
  const name = row.student_name || 'Unnamed Record';
  const sy = row.student_records?.sy_graduated || '—';
  const stage = row.action_type || 'Released';
  const staffName = row.profiles?.full_name || row.profiles?.email || 'Staff';
  const time = formatTime(row.released_at);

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
            <div className="text-secondary small">SY {sy}</div>
          </div>
        </div>
      </td>

      <td className="py-2 text-nowrap">
        <span
          className={`small rounded-pill fw-medium px-2 py-1 ${getStageBadgeClass(stage)}`}
        >
          {stage}
        </span>
      </td>

      <td className="py-2 text-dark fw-medium text-nowrap">
        {row.recipient_school || '—'}
      </td>

      <td className="py-2 text-nowrap">
        <div className="fw-medium text-dark">{formatDate(row.released_at)}</div>
        {time && <div className="text-secondary small">{time}</div>}
      </td>

      <td className="py-2 text-dark fw-medium text-nowrap">
        {row.remarks || '—'}
      </td>

      <td className="pe-4 py-2 text-dark fw-medium text-nowrap">
        {staffName}
      </td>
    </tr>
  );
}
