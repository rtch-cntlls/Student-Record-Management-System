'use client';

export default function MaintenanceDetailsModal({ log, onClose }) {
  if (!log) return null;

  const badgeClasses = {
    'Pending Inspection': "bg-warning-subtle text-warning-emphasis border-warning-subtle",
    'In Repair': "bg-info-subtle text-info-emphasis border-info-subtle",
    'Resolved': "bg-success-subtle text-success-emphasis border-success-subtle",
    'Disposed': "bg-danger-subtle text-danger-emphasis border-danger-subtle"
  };
  const badgeClass = badgeClasses[log.status] || "bg-light text-secondary-emphasis border-secondary-subtle";

  return (
    <div 
      className="modal show d-block fade" 
      tabIndex="-1" 
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.62)',
        transition: 'all 0.2s ease-in-out'
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg bg-white">

          <div className="modal-header px-4 pt-4 pb-2 border-0 d-flex align-items-center justify-content-between">
            <div>
              <span className="text-uppercase tracking-wider text-muted fw-bold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
                Maintenance Log
              </span>
              <h5 className="modal-title fw-bold text-custom m-0 mt-0 " style={{ fontSize: '18px', letterSpacing: '-0.01em' }}>
                Historical Record
              </h5>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              style={{ fontSize: '12px', padding: '10px' }} 
              onClick={onClose}
            ></button>
          </div> 

          <div className="modal-body px-4 py-3">

            <div className="d-flex align-items-center mb-4 p-3 border border-slate-100 rounded-3" style={{ backgroundColor: '#f8fafc' }}>
              <img 
                src={log.inventory?.image || "/placeholder.png"} 
                width={44} 
                height={44}
                className="rounded-2 object-fit-cover me-3 border border-light" 
                alt=""  />
              <div className="overflow-hidden">
                <h6 className="fw-semibold mb-0 text-dark text-truncate" style={{ fontSize: '14px' }}>
                  {log.inventory?.name || 'Unknown Asset'}
                </h6>
                <span className="text-muted d-block mt-0.5" style={{ fontSize: '12px' }}>
                  ID: {log.inventory_id}
                </span>
              </div>
            </div>

            <div className="row g-4 mb-4">
              <div className="col-6">
                <span className="d-block text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>Status</span>
                <span className={`badge border fw-medium px-2.5 py-1 rounded-2 ${badgeClass}`} style={{ fontSize: '12px' }}>
                  {log.status}
                </span>
              </div>
              
              <div className="col-6">
                <span className="d-block text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>Financial Impact</span>
                <span className="d-block text-dark fw-semibold" style={{ fontSize: '14px' }}>
                  {log.status === 'Disposed' ? (
                    <span className="text-rose-600">Written Off</span>
                  ) : (
                    `₱${(log.repair_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                  )}
                </span>
              </div>

              <div className="col-6">
                <span className="d-block text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>Logged Date</span>
                <span className="d-block text-dark fw-medium" style={{ fontSize: '13px' }}>
                  {new Date(log.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              </div>

              <div className="col-6">
                <span className="d-block text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>Completed Date</span>
                <span className="d-block text-dark fw-medium" style={{ fontSize: '13px' }}>
                  {log.completion_date ? new Date(log.completion_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                </span>
              </div>
            </div>

            <hr className="my-3 text-black-50 opacity-10" />

            <div className="d-flex flex-column gap-3">
                <div>
                    <label className="d-block text-muted mb-1 fw-medium"  style={{ fontSize: '11px' }}>
                    Initial Issue Description
                    </label>
                    <textarea  id="issueDescription"
                    readOnly  className="form-control form-control-sm border-light-subtle shadow-none"
                    rows={3}
                    style={{ 
                        fontSize: '13px', 
                        resize: 'none', 
                        cursor: 'default'
                    }}
                    value={log.issue_description || 'No description recorded.'}  />
                </div>

                <div>
                    <label className="d-block text-muted mb-1 fw-medium" style={{ fontSize: '11px' }} >
                    Resolution / Action Taken
                    </label>
                    <textarea  id="repairAction"  readOnly
                    className="form-control form-control-sm border-light-subtle shadow-none"
                    rows={3}
                    style={{ 
                        fontSize: '13px', 
                        resize: 'none', 
                        cursor: 'default'
                    }}
                    value={log.repair_action || 'No action items recorded.'} />
                </div>
            </div>
          </div>

          <div className="modal-footer px-4 pb-4 pt-2 border-0">
            <button 
              type="button" 
              className="btn w-100 border text-secondary fw-medium rounded-3 py-2 shadow-sm bg-purple hover-bg-light" 
              style={{ fontSize: '13px', transition: 'background 0.15s ease' }}
              onClick={onClose}  >
              Close Window
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}