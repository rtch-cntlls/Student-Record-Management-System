import '@/style/recent-records-table.css';

function getInitials(fullName) {
    if (!fullName) return 'SR';
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(fullName) {
    const tones = [
        'bg-success-subtle text-success border border-success-subtle',
        'bg-primary-subtle text-primary-emphasis border border-primary-subtle',
        'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
        'bg-info-subtle text-info-emphasis border border-info-subtle',
        'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle',
    ];
    if (!fullName) return tones[4];
    let hash = 0;
    for (let i = 0; i < fullName.length; i += 1) {
        hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return tones[Math.abs(hash) % tones.length];
}

function getStatusBadge(status) {
    switch (status) {
        case 'Released':
            return 'bg-success-subtle text-success border border-success-subtle';
        case 'Archived':
            return 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle';
        default:
            return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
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

export default function RecentRecordsTable({ records = [] }) {
    return (
        <div className="card bg-white border-0 rounded-3 shadow-sm h-100 p-3">
            <div className="card-header bg-white border-bottom px-2 py-2 d-flex align-items-center justify-content-between">
                <div>
                    <h3 className="h6 fw-semibold text-dark mb-0">Recent Student Records</h3>
                    <span className="text-secondary small">Latest Form 137 updates</span>
                </div>
            </div>

            <div className="table-responsive">
                <table className="records-table table align-middle mb-0 small">
                    <thead className="table-light text-secondary border-0">
                        <tr>
                            <th className="ps-4 py-3 fw-bold">Student</th>
                            <th className="py-3 fw-bold">SY Graduated</th>
                            <th className="py-3 fw-bold">Status</th>
                            <th className="pe-4 py-3 text-end fw-bold">Updated</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {records.length ? (
                            records.map((row) => {
                                const name = row.full_name || 'Unnamed Record';
                                return (
                                    <tr key={row.id}>
                                        <td className="ps-4 py-2">
                                            <div className="d-flex align-items-center gap-3">
                                                <div
                                                    className={`student-avatar rounded-circle d-flex align-items-center justify-content-center fw-semibold flex-shrink-0 ${getAvatarTone(name)}`}
                                                    aria-hidden="true"
                                                >
                                                    {getInitials(name)}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="fw-bold text-dark text-truncate">{name}</div>
                                                    <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                                                        {row.form_137_url ? 'Form 137 attached' : 'No file attached'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-2 text-secondary fw-semibold small text-nowrap">
                                            {row.sy_graduated || '—'}
                                        </td>
                                        <td className="py-2 text-nowrap">
                                            <span
                                                className={`badge rounded-pill fw-medium px-2 py-1 ${getStatusBadge(row.status)}`}
                                            >
                                                {row.status || 'Pending'}
                                            </span>
                                        </td>
                                        <td className="pe-4 py-2 text-end text-secondary fw-semibold small text-nowrap">
                                            {formatDate(row.updated_at)}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={4} className="text-center text-secondary py-5">
                                    No student records found yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
