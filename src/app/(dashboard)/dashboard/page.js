import Link from 'next/link';
import {
  FileText,
  Clock,
  Archive,
  Send,
  ArrowUpRight,
  Upload,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import FolderStatCard from './card';
import SyGraduatedChart from './syGraduatedChart';
import FileCoverageChart from './fileCoverageChart';
import RecentRecordsTable from './recentTable';
import ReleaseActivityCard from './releaseActivity';

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { count: totalRecords },
    { count: pendingRecords },
    { count: archivedRecords },
    { count: releasedLogs },
    { data: profile },
    { data: recentLogs },
    { data: recentRecords },
    { data: activeRecordFiles },
  ] = await Promise.all([
    supabase
      .from('student_records')
      .select('*', { count: 'exact', head: true }),
    supabase
      .from('student_records')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Pending'),
    supabase
      .from('student_records')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Archived'),
    supabase
      .from('released_logs')
      .select('*', { count: 'exact', head: true }),
    supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', user.id)
      .single(),
    supabase
      .from('released_logs')
      .select('id, student_name, action_type, released_at')
      .order('released_at', { ascending: false })
      .limit(6),
    supabase
      .from('student_records')
      .select('id, full_name, sy_graduated, status, updated_at, form_137_url')
      .order('updated_at', { ascending: false, nullsFirst: false })
      .limit(5),
    supabase
      .from('student_records')
      .select('sy_graduated, form_137_url')
      .or('status.is.null,status.neq.Archived'),
  ]);

  const kpis = [
    {
      label: 'Total Records',
      value: totalRecords ?? 0,
      hint: 'All Form 137 entries',
      href: '/list',
      icon: FileText,
      tabClass: 'bg-body-tertiary border',
    },
    {
      label: 'Pending',
      value: pendingRecords ?? 0,
      hint: 'Awaiting verification',
      href: '/list',
      icon: Clock,
      tabClass: 'bg-warning-subtle border border-warning-subtle',
    },
    {
      label: 'Archived',
      value: archivedRecords ?? 0,
      hint: 'Stored in archive',
      href: '/archive',
      icon: Archive,
      tabClass: 'bg-secondary-subtle border border-secondary-subtle',
    },
    {
      label: 'Released Logs',
      value: releasedLogs ?? 0,
      hint: 'Completed releases',
      href: '/release',
      icon: Send,
      tabClass: 'bg-success-subtle border border-success-subtle',
    },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pb-3">
        <div>
          <h2 className="h5 fw-semibold text-dark mb-1">Records Overview</h2>
          <p className="text-secondary small mb-0">
            Track Form 137 intake, archived files, and release logs.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link
            href="/list"
            className="btn btn-outline-secondary btn-sm rounded-4 d-inline-flex align-items-center gap-1 px-3"
          >
            <Upload size={14} />
            <span>Manage Records</span>
          </Link>
          <Link
            href="/release"
            className="btn btn-success btn-sm rounded-4 d-inline-flex align-items-center gap-1 px-3"
          >
            <span>Release Form 137</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-2">
        {kpis.map((item) => (
          <div key={item.label} className="col-12 col-sm-6 col-xl-3">
            <FolderStatCard {...item} />
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <SyGraduatedChart records={activeRecordFiles ?? []} />
        </div>

        <div className="col-12 col-xl-4">
          <FileCoverageChart records={activeRecordFiles ?? []} />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <RecentRecordsTable records={recentRecords ?? []} />
        </div>

        <div className="col-12 col-xl-5">
          <ReleaseActivityCard logs={recentLogs ?? []} />
        </div>
      </div>
    </div>
  );
}
