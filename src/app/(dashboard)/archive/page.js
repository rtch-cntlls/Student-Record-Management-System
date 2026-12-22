import { createClient } from '@/lib/supabase/server';
import ArchivedRecordsTable from '@/components/archive/ArchivedRecordsTable';

export const dynamic = 'force-dynamic';

export default async function ArchivePage() {
  const supabase = await createClient();

  const { data: records, error } = await supabase
    .from('student_records')
    .select(
      'id, full_name, sy_graduated, form_137_url, status, release_count, created_at, updated_at'
    )
    .eq('status', 'Archived')
    .order('updated_at', { ascending: false });

  if (error) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger small mb-0">
          Failed to load archived records: {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h2 className="h5 fw-semibold text-dark mb-1">Archived Records</h2>
        <p className="text-secondary small mb-0">
          Student Form 137 records moved out of the active ledger.
        </p>
      </div>

      <ArchivedRecordsTable records={records ?? []} />
    </div>
  );
}
