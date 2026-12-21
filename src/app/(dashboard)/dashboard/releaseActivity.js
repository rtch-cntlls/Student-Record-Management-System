function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

function getActionBadge(actionType) {
  switch (actionType) {
    case 'Archived':
      return 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle';
    case 'Pending':
      return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
    default:
      return 'bg-success-subtle text-success border border-success-subtle';
  }
}

export default function ReleaseActivityCard({ logs = [] }) {
  return (
    <div className="card bg-white border-0 p-3 shadow-sm rounded-3 h-100">
      <div className="card-header bg-white border-bottom px-2 py-2 d-flex align-items-center justify-content-between">
        <div>
          <h3 className="h6 fw-semibold text-dark mb-0">Release Activity</h3>
          <span className="text-secondary small">Audit trail from released logs</span>
        </div>
      </div>

      <div className="list-group list-group-flush">
        {logs.length ? (
          logs.map((log) => (
            <div
              key={log.id}
              className="list-group-item px-4 py-3 d-flex align-items-center justify-content-between gap-3"
            >
              <div className="min-w-0">
                <div className="fw-medium text-dark text-truncate small">
                  {log.student_name || 'Student Record'}
                </div>
                <div className="mt-1">
                  <span
                    className={`badge rounded-pill fw-medium ${getActionBadge(log.action_type)}`}
                  >
                    {log.action_type || 'Released'}
                  </span>
                </div>
              </div>
              <span className="text-secondary small fw-semibold text-nowrap">
                {formatDate(log.released_at)}
              </span>
            </div>
          ))
        ) : (
          <div className="text-center text-secondary small py-5 px-4">
            No release activity recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
