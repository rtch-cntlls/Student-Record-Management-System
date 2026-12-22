import { createClient } from '@/lib/supabase/server';
import ReleaseLogsLedger from '@/components/release/ReleaseLogs';

export const dynamic = 'force-dynamic';

export default async function ReleasePage() {
  const supabase = await createClient();

  const { data: logs, error } = await supabase
    .from('released_logs')
    .select(`
      id,
      student_id,
      student_name,
      action_type,
      release_sequence,
      recipient_school,
      remarks,
      released_by,
      released_at,
      profiles:released_by (
        full_name,
        email
      ),
      student_records:student_id (
        sy_graduated,
        form_137_url,
        status,
        release_count
      )
    `)
    .order('released_at', { ascending: false });

  if (error) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger small mb-0">
          Failed to load release logs: {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h2 className="h5 fw-semibold text-dark mb-1">Released Records</h2>
        <p className="text-secondary small mb-0">
          Audit log of Form 137 releases, recipient schools, and remarks.
        </p>
      </div>

      <ReleaseLogsLedger logs={logs ?? []} />
    </div>
  );
}
