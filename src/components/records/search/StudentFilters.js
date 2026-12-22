'use client';

import { Search } from 'lucide-react';
import LedgerDropdown from './Dropdown';

const STATUS_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Verified', label: 'Verified' },
  { value: 'First Release', label: 'First Release' },
  { value: 'Second Release', label: 'Second Release' },
  { value: 'Archived', label: 'Archived' },
];

export default function StudentFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  syFilter,
  onSyChange,
  syOptions,
  hasActiveFilters,
  onReset,
}) {
  return (
    <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-md-3 gap-2">
      <div className="records-filter-search position-relative w-100">
        <span
          className="records-filter-icon position-absolute top-50 translate-middle-y text-secondary d-flex"
          aria-hidden="true"
        >
          <Search size={15} />
        </span>
        <input
          type="search"
          className="records-filter-input form-control form-control-sm bg-white rounded-pill small w-100"
          placeholder="Filter by student or school year"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Filter by student or school year"
        />
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2">
        <LedgerDropdown
          label="Status"
          value={statusFilter}
          options={STATUS_OPTIONS}
          onChange={onStatusChange}
        />

        <LedgerDropdown
          label="SY"
          value={syFilter}
          options={syOptions}
          onChange={onSyChange}
        />

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-sm btn-link text-secondary text-decoration-none px-2"
            onClick={onReset}
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
