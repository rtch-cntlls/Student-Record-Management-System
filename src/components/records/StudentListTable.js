'use client';

import { useState, useMemo, useRef, useEffect, useTransition } from 'react';

import CreateRecordSheet from './create/CreateRecord';
import ReleaseRecordModal from './create/ReleaseRecord';

import { archiveStudentRecord } from '@/features/records/actions';
import { PAGE_SIZE } from '@/features/records/table-helpers';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import StudentFilters from './search/StudentFilters';
import StudentTableHeader from './StudentTableHeader';
import StudentTableRow from './StudentTableRow';
import '@/style/student-list.css';

export default function StudentListTable({ records = [] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [syFilter, setSyFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [releasingRecord, setReleasingRecord] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPending, startTransition] = useTransition();
  const menuContainerRef = useRef(null);

  useEffect(() => {
    if (!openMenuId) return;

    const handlePointerDown = (e) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target)
      ) {
        setOpenMenuId(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const syOptions = useMemo(() => {
    const years = [
      ...new Set(records.map((r) => r.sy_graduated).filter(Boolean)),
    ]
      .sort()
      .reverse();
    return [
      { value: 'All', label: 'All' },
      ...years.map((sy) => ({ value: sy, label: sy })),
    ];
  }, [records]);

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
        statusFilter === 'All' || (row.status || 'Pending') === statusFilter;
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

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRecords.slice(start, start + PAGE_SIZE);
  }, [filteredRecords, safePage]);

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || syFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setSyFilter('All');
    setSortConfig({ key: null, direction: 'asc' });
    setPage(1);
  };

  const handleArchive = (id) => {
    setErrorMsg('');
    setOpenMenuId(null);
    startTransition(async () => {
      const res = await archiveStudentRecord(id);
      if (res?.error) setErrorMsg(res.error);
    });
  };

  const rowHandlers = (row) => ({
    row,
    menuOpen: openMenuId === row.id,
    isPending,
    onToggleMenu: (id) =>
      setOpenMenuId((prev) => (prev === id ? null : id)),
    onRelease: (r) => {
      setErrorMsg('');
      setOpenMenuId(null);
      setReleasingRecord(r);
    },
    onEdit: (r) => {
      setErrorMsg('');
      setOpenMenuId(null);
      setEditingRecord(r);
    },
    onArchive: handleArchive,
  });

  return (
    <div className="d-flex flex-column gap-3" ref={menuContainerRef}>
      <StudentFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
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
        className="records-sheet bg-white border-0 rounded-3 overflow-visible shadow-sm"
        aria-label="Student records"
      >
        {/* Desktop / Tablet table */}
        <div className="table-responsive overflow-visible d-none d-md-block">
          <table className="records-table table align-middle mb-0 small">
            <StudentTableHeader sortConfig={sortConfig} onSort={handleSort} />
            <tbody>
              {paginatedRecords.length ? (
                paginatedRecords.map((row) => (
                  <StudentTableRow key={row.id} variant="row" {...rowHandlers(row)} />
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

        {/* Mobile stacked rows */}
        <div className="d-md-none">
          {paginatedRecords.length ? (
            paginatedRecords.map((row) => (
              <StudentTableRow key={row.id} variant="card" {...rowHandlers(row)} />
            ))
          ) : (
            <EmptyState
              hasActiveFilters={hasActiveFilters}
              onReset={clearFilters}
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
            ariaLabel="Records pagination"
          />
        )}
      </section>

      {editingRecord && (
        <CreateRecordSheet
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
        />
      )}

      {releasingRecord && (
        <ReleaseRecordModal
          record={releasingRecord}
          onClose={() => setReleasingRecord(null)}
        />
      )}
    </div>
  );
}
