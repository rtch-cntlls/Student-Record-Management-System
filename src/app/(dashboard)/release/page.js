import { createClient } from '@/lib/supabase/server';
import ReleaseLogsLedger from '@/components/release/ReleaseLogs';

export const dynamic = 'force-dynamic';

export default async function ReleasePage() {
  const supabase = await createClient();

  const { data: logs, error: logsError } = await supabase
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

  if (logsError) {
    return (
      <div className="py-4">
        <div className="alert alert-danger small mb-0">
          Failed to load release logs: {logsError.message}
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-3">
        <div>
          <h1 className="h4 fw-semibold text-dark mb-1">Released Records</h1>
          <p className="text-secondary small mb-0">
            Audit log of Form 137 first releases, second releases, recipient schools, and remarks.
          </p>
        </div>
      </div>

      <ReleaseLogsLedger logs={logs ?? []} />
    </div>
  );
}
