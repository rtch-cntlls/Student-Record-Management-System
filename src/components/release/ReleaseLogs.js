'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import StudentFilters from '@/components/records/StudentFilters';
import '@/style/student-list.css';

const PAGE_SIZE = 10;

function getInitials(fullName) {
  if (!fullName) return 'SR';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getStageBadgeClass(actionType) {
  switch (actionType) {
    case 'First Release':
      return 'bg-success text-white border border-success-subtle';
    case 'Second Release':
    case 'Re-released':
      return 'bg-info text-dark border border-info-subtle';
    case 'Archived':
      return 'bg-secondary text-white border border-secondary-subtle';
    default:
      return 'bg-warning text-dark border border-warning-subtle';
  }
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function formatTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function ReleaseLogsLedger({ logs = [] }) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [syFilter, setSyFilter] = useState('All');
  const [page, setPage] = useState(1);

  const syOptions = useMemo(() => {
    const years = [
      ...new Set(
        logs.map((l) => l.student_records?.sy_graduated).filter(Boolean)
      ),
    ]
      .sort()
      .reverse();
    return [
      { value: 'All', label: 'All' },
      ...years.map((sy) => ({ value: sy, label: sy })),
    ];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return logs.filter((row) => {
      const name = (row.student_name || '').toLowerCase();
      const sy = (row.student_records?.sy_graduated || '').toLowerCase();
      const recipient = (row.recipient_school || '').toLowerCase();
      const remarks = (row.remarks || '').toLowerCase();
      const staff = (
        row.profiles?.full_name ||
        row.profiles?.email ||
        ''
      ).toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        sy.includes(query) ||
        recipient.includes(query) ||
        remarks.includes(query) ||
        staff.includes(query);

      const matchesStage =
        stageFilter === 'All' || row.action_type === stageFilter;

      const matchesSy =
        syFilter === 'All' || row.student_records?.sy_graduated === syFilter;

      return matchesSearch && matchesStage && matchesSy;
    });
  }, [logs, search, stageFilter, syFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedLogs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, safePage]);

  const paginationItems = useMemo(() => {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
      .filter((num) => {
        if (totalPages <= 7) return true;
        return num === 1 || num === totalPages || Math.abs(num - safePage) <= 1;
      })
      .reduce((acc, num, i, arr) => {
        if (i > 0 && num - arr[i - 1] > 1) {
          acc.push(`gap-${arr[i - 1]}`);
        }
        acc.push(num);
        return acc;
      }, []);
  }, [totalPages, safePage]);

  const hasActiveFilters =
    Boolean(search.trim()) || stageFilter !== 'All' || syFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setStageFilter('All');
    setSyFilter('All');
    setPage(1);
  };

  return (
    <div className="d-flex flex-column gap-3">
      <StudentFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={stageFilter}
        onStatusChange={(val) => {
          setStageFilter(val);
          setPage(1);
        }}
        syFilter={syFilter}
        onSyChange={(val) => {
          setSyFilter(val);
          setPage(1);
        }}
        syOptions={syOptions}
        hasActiveFilters={hasActiveFilters}
        onReset={clearFilters}
      />

      <section
        className="records-sheet bg-white border-0 rounded-3 overflow-hidden shadow-sm"
        aria-label="Released Form 137 logs"
      >
        {/* Desktop / Tablet ledger table */}
        <div className="table-responsive d-none d-md-block">
          <table className="records-table table align-middle mb-0 small">
            <thead>
              <tr>
                <th className="ps-4 py-3 fw-semibold text-uppercase">Student</th>
                <th className="py-3 fw-semibold text-uppercase text-nowrap">Stage</th>
                <th className="py-3 fw-semibold text-uppercase text-nowrap">
                  Recipient School
                </th>
                <th className="py-3 fw-semibold text-uppercase text-nowrap">
                  Released At
                </th>
                <th className="py-3 fw-semibold text-uppercase text-nowrap">Remarks</th>
                <th className="pe-4 py-3 fw-semibold text-uppercase text-nowrap">
                  Released By
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.length ? (
                paginatedLogs.map((row) => {
                  const name = row.student_name || 'Unnamed Record';
                  const sy = row.student_records?.sy_graduated || '—';
                  const stage = row.action_type || 'Released';
                  const staffName =
                    row.profiles?.full_name || row.profiles?.email || 'Staff';
                  const time = formatTime(row.released_at);

                  return (
                    <tr key={row.id}>
                      <td className="ps-4 py-2">
                        <div className="d-flex align-items-center gap-3">
                          <span
                            className="student-badge rounded-pill bg-secondary border-0 text-white fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
                            aria-hidden="true"
                          >
                            {getInitials(name)}
                          </span>
                          <div className="min-w-0">
                            <div className="fw-bold text-dark text-truncate">
                              {name}
                            </div>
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
                        <div className="fw-medium text-dark">
                          {formatDate(row.released_at)}
                        </div>
                        {time && (
                          <div className="text-secondary small">{time}</div>
                        )}
                      </td>

                      <td className="py-2 text-dark fw-medium text-nowrap">
                        {row.remarks || '—'}
                      </td>

                      <td className="pe-4 py-2 text-dark fw-medium text-nowrap">
                        {staffName}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-5">
                    <div className="fw-medium text-dark mb-1">
                      No matching records
                    </div>
                    <div className="text-secondary small mb-2">
                      Try adjusting your search term or active filters.
                    </div>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked ledger rows */}
        <div className="d-md-none divide-y">
          {paginatedLogs.length ? (
            paginatedLogs.map((row) => {
              const name = row.student_name || 'Unnamed Record';
              const sy = row.student_records?.sy_graduated || '—';
              const stage = row.action_type || 'Released';
              const staffName =
                row.profiles?.full_name || row.profiles?.email || 'Staff';
              const time = formatTime(row.released_at);

              return (
                <div key={row.id} className="p-3 border-bottom small">
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <span
                        className="student-badge rounded-pill bg-secondary border-0 text-white fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        aria-hidden="true"
                      >
                        {getInitials(name)}
                      </span>
                      <div className="min-w-0">
                        <div className="fw-bold text-dark text-truncate">
                          {name}
                        </div>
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
            })
          ) : (
            <div className="text-center py-5 px-3">
              <div className="fw-medium text-dark mb-1">No matching records</div>
              <div className="text-secondary small mb-2">
                Try adjusting your search term or active filters.
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {filteredLogs.length > 0 && (
          <div className="bg-body-tertiary border-top px-3 px-md-4 py-2 small text-secondary d-flex flex-wrap align-items-center justify-content-between gap-2 rounded-bottom-3">
            <span className="text-nowrap">
              {filteredLogs.length}{' '}
              {filteredLogs.length === 1 ? 'entry' : 'entries'}
            </span>

            <nav
              aria-label="Release logs pagination"
              className="d-flex align-items-center gap-1"
            >
              <button
                type="button"
                className="records-pager-btn"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={14} />
              </button>

              {paginationItems.map((item) =>
                typeof item === 'string' ? (
                  <span
                    key={item}
                    className="px-1 text-secondary user-select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    aria-current={item === safePage ? 'page' : undefined}
                    className={`records-pager-btn ${item === safePage ? 'is-active' : ''}`}
                    onClick={() => setPage(item)}
                  >
                    {item}
                  </button>
                )
              )}

              <button
                type="button"
                className="records-pager-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight size={14} />
              </button>
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
