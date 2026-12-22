'use client';

import { useState, useMemo } from 'react';
import StudentFilters from '@/components/records/search/StudentFilters';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import {
  buildSyOptions,
  paginateItems,
} from '@/features/records/table-helpers';
import ReleaseTableHeader from './ReleaseTableHeader';
import ReleaseTableRow from './ReleaseTableRow';
import ReleaseMobileCard from './ReleaseMobileCard';
import '@/style/student-list.css';

const STAGE_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'First Release', label: 'First Release' },
  { value: 'Second Release', label: 'Second Release' },
  { value: 'Re-released', label: 'Re-released' },
  { value: 'Archived', label: 'Archived' },
];

export default function ReleaseLogsTable({ logs = [] }) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [syFilter, setSyFilter] = useState('All');
  const [page, setPage] = useState(1);

  const syOptions = useMemo(
    () => buildSyOptions(logs, (row) => row.student_records?.sy_graduated),
    [logs]
  );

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

  const { totalPages, safePage, pageItems: paginatedLogs } = useMemo(
    () => paginateItems(filteredLogs, page),
    [filteredLogs, page]
  );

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
        statusOptions={STAGE_OPTIONS}
        statusLabel="Stage"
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
        <div className="table-responsive d-none d-md-block">
          <table className="records-table table align-middle mb-0 small">
            <ReleaseTableHeader />
            <tbody>
              {paginatedLogs.length ? (
                paginatedLogs.map((row) => (
                  <ReleaseTableRow key={row.id} row={row} />
                ))
              ) : (
                <EmptyState
                  hasActiveFilters={hasActiveFilters}
                  onReset={clearFilters}
                  asRow
                  colSpan={6}
                />
              )}
            </tbody>
          </table>
        </div>

        <div className="d-md-none divide-y">
          {paginatedLogs.length ? (
            paginatedLogs.map((row) => (
              <ReleaseMobileCard key={row.id} row={row} />
            ))
          ) : (
            <EmptyState
              hasActiveFilters={hasActiveFilters}
              onReset={clearFilters}
            />
          )}
        </div>

        {filteredLogs.length > 0 && (
          <Pagination
            totalCount={filteredLogs.length}
            safePage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            singularLabel="entry"
            pluralLabel="entries"
            ariaLabel="Release logs pagination"
          />
        )}
      </section>
    </div>
  );
}
