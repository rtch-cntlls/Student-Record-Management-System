import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import StudentListTable from '@/components/records/StudentListTable';
import CreateRecordSheet from '@/components/records/CreateRecord';

export default async function StudentListPage() {
  const supabase = await createClient();

  const { data: records } = await supabase
    .from('student_records')
    .select('id, full_name, sy_graduated, status, form_137_url, created_at, updated_at')
    .order('created_at', { ascending: false });

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-3">
        <div>
          <h2 className="h5 fw-semibold text-dark mb-1">Student Records List</h2>
          <p className="text-secondary small mb-0">
            Search, filter, release, or archive Form 137 student entries.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link
            href="/release"
            className="btn btn-outline-secondary btn-sm rounded-4 d-inline-flex align-items-center gap-1 px-3"
          >
            <span>Release Logs</span>
            <ArrowUpRight size={14} />
          </Link>
          <CreateRecordSheet />
        </div>
      </div>

      <StudentListTable records={records ?? []} />
    </div>
  );
}
