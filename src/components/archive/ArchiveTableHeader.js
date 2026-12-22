'use client';

import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

function SortIcon({ field, sortConfig }) {
  if (sortConfig.key !== field) {
    return (
      <ArrowUpDown
        size={13}
        className="text-secondary opacity-75"
        aria-hidden="true"
      />
    );
  }
  return sortConfig.direction === 'asc' ? (
    <ArrowUp size={13} className="text-success" aria-hidden="true" />
  ) : (
    <ArrowDown size={13} className="text-success" aria-hidden="true" />
  );
}

export default function ArchiveTableHeader({ sortConfig, onSort }) {
  const getAriaSort = (key) => {
    if (sortConfig.key !== key) return 'none';
    return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <thead>
      <tr>
        <th
          className="ps-4 py-3 fw-semibold text-uppercase"
          aria-sort={getAriaSort('full_name')}
        >
          <button
            type="button"
            className="btn btn-link p-0 border-0 text-decoration-none fw-semibold text-uppercase text-reset d-inline-flex align-items-center gap-1"
            onClick={() => onSort('full_name')}
          >
            <span>Student</span>
            <SortIcon field="full_name" sortConfig={sortConfig} />
          </button>
        </th>
        <th
          className="py-3 fw-semibold text-uppercase text-nowrap"
          aria-sort={getAriaSort('sy_graduated')}
        >
          <button
            type="button"
            className="btn btn-link p-0 border-0 text-decoration-none fw-semibold text-uppercase text-reset d-inline-flex align-items-center gap-1"
            onClick={() => onSort('sy_graduated')}
          >
            <span>SY Graduated</span>
            <SortIcon field="sy_graduated" sortConfig={sortConfig} />
          </button>
        </th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">
          Form 137
        </th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">
          Status
        </th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">
          Archived
        </th>
        <th className="pe-4 py-3 fw-semibold text-uppercase text-end text-nowrap" />
      </tr>
    </thead>
  );
}
