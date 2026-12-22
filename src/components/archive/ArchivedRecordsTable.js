'use client';

import { useState, useMemo, useTransition } from 'react';
import { restoreStudentRecord } from '@/features/records/actions';
import { buildSyOptions, paginateItems } from '@/features/records/table-helpers';
import StudentFilters from '@/components/records/search/StudentFilters';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import ArchiveTableHeader from './ArchiveTableHeader';
import ArchiveTableRow from './ArchiveTableRow';
import '@/style/student-list.css';

const ARCHIVE_STATUS_OPTIONS = [{ value: 'Archived', label: 'Archived' }];

export default function ArchivedRecordsTable({ records = [] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Archived');
  const [syFilter, setSyFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPending, startTransition] = useTransition();

  const syOptions = useMemo(() => buildSyOptions(records), [records]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = records.filter((row) => {
      const matchesSearch =
        !query ||
        (row.full_name || '').toLowerCase().includes(query) ||
        (row.sy_graduated || '').toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === 'All' || (row.status || 'Archived') === statusFilter;
      const matchesSy = syFilter === 'All' || row.sy_graduated === syFilter;
      return matchesSearch && matchesStatus && matchesSy;
    });

    if (!sortConfig.key) return list;

    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const aVal = (
        sortConfig.key === 'full_name' ? a.full_name : a.sy_graduated || ''
      ).toLowerCase();
      const bVal = (
        sortConfig.key === 'full_name' ? b.full_name : b.sy_graduated || ''
      ).toLowerCase();
      return (
        aVal.localeCompare(bVal, undefined, {
          numeric: true,
          sensitivity: 'base',
        }) * dir
      );
    });
  }, [records, search, statusFilter, syFilter, sortConfig]);

  const { totalPages, safePage, pageItems: paginatedRecords } = useMemo(
    () => paginateItems(filteredRecords, page),
    [filteredRecords, page]
  );

  const hasActiveFilters =
    Boolean(search.trim()) || syFilter !== 'All' || statusFilter !== 'Archived';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('Archived');
    setSyFilter('All');
    setSortConfig({ key: null, direction: 'asc' });
    setPage(1);
  };

  const handleRestore = (id) => {
    setErrorMsg('');
    startTransition(async () => {
      const res = await restoreStudentRecord(id);
      if (res?.error) setErrorMsg(res.error);
    });
  };

  return (
    <div className="d-flex flex-column gap-3">
      <StudentFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        statusOptions={ARCHIVE_STATUS_OPTIONS}
        onStatusChange={(val) => {
          setStatusFilter(val);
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

      {errorMsg && (
        <div className="alert alert-danger py-2 px-3 small mb-0">
          {errorMsg}
        </div>
      )}

      <section
        className="records-sheet bg-white border-0 rounded-3 overflow-hidden shadow-sm"
        aria-label="Archived student records"
      >
        <div className="table-responsive d-none d-md-block">
          <table className="records-table table align-middle mb-0 small">
            <ArchiveTableHeader sortConfig={sortConfig} onSort={handleSort} />
            <tbody>
              {paginatedRecords.length ? (
                paginatedRecords.map((row) => (
                  <ArchiveTableRow
                    key={row.id}
                    row={row}
                    variant="row"
                    isPending={isPending}
                    onRestore={handleRestore}
                  />
                ))
              ) : (
                <EmptyState
                  hasActiveFilters={hasActiveFilters}
                  onReset={clearFilters}
                  asRow
                  colSpan={6}
                  title={
                    hasActiveFilters
                      ? 'No matching archived records'
                      : 'No archived records'
                  }
                />
              )}
            </tbody>
          </table>
        </div>

        <div className="d-md-none">
          {paginatedRecords.length ? (
            paginatedRecords.map((row) => (
              <ArchiveTableRow
                key={row.id}
                row={row}
                variant="card"
                isPending={isPending}
                onRestore={handleRestore}
              />
            ))
          ) : (
            <EmptyState
              hasActiveFilters={hasActiveFilters}
              onReset={clearFilters}
              title={
                hasActiveFilters
                  ? 'No matching archived records'
                  : 'No archived records'
              }
            />
          )}
        </div>

        {filteredRecords.length > 0 && (
          <Pagination
            isPending={isPending}
            safePage={safePage}
            totalPages={totalPages}
            totalCount={filteredRecords.length}
            onPageChange={setPage}
            singularLabel="record"
            pluralLabel="records"
            ariaLabel="Archived records pagination"
          />
        )}
      </section>
    </div>
  );
}
