'use client';

export default function ReturnDetailsModal({ isOpen, onClose, item }) {
  if (!isOpen || !item) return null;

  const isGood = item.condition_on_return?.includes("Good") || !item.condition_on_return;
  const isDamaged = item.condition_on_return?.includes("Damaged");
  
  let conditionBadgeClass = "bg-purple";
  if (isDamaged) conditionBadgeClass = "bg-purple";
  else if (item.condition_on_return?.includes("Lost")) conditionBadgeClass = "bg-danger-subtle text-danger border-danger-subtle";

  const headerBgImage = item.inventory?.image || "/placeholder.png";

  return (
    <>
      <div 
        className="modal-backdrop fade show" 
        style={{ opacity: 0.4, backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
        onClick={onClose}  />
      <div 
        className="modal fade show d-block d-flex align-items-center justify-content-center" 
        tabIndex="-1" 
        role="dialog"
        aria-modal="true" >
        <div className="modal-dialog modal-dialog-centered w-100" style={{ maxWidth: '550px', margin: '1.75rem' }}>
          <div className="modal-content border-0 shadow-lg rounded overflow-hidden bg-white">

            <div 
              className="position-relative p-4 d-flex flex-column justify-content-end" 
              style={{ 
                height: '160px',
                backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.8)), url(${headerBgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}  >
              <button 
                type="button" 
                className="btn-close btn-close-white position-absolute top-0 end-0 m-3 rounded-circle p-2"
                style={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                  backdropFilter: 'blur(4px)',
                  fontSize: '0.75rem' 
                }} 
                aria-label="Close"
                onClick={onClose} />
              <h4 className="text-white fw-bold m-0 tracking-tight">Asset Returns</h4>
              <p className="text-white-50 small m-0">Return Transaction Details</p>
            </div>

            <div className="modal-body p-4">

              <div className="d-flex align-items-center justify-content-between pb-3 mb-4 border-bottom">
                <div className="d-flex align-items-center gap-3">
                  <div className="border rounded-3 bg-light d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                    <img 
                      src={headerBgImage} 
                      className="img-fluid rounded object-fit-contain"
                      alt=""
                    />
                  </div>
                  <div>
                    <h5 className="text-dark fw-bold mb-0 fs-6">{item.inventory?.name || "Unknown Asset"}</h5>
                    <span className="text-muted font-monospace small">ID: #{item.inventory_id?.substring(0, 12).toUpperCase()}</span>
                  </div>
                </div>
                <div>
                  <span className={`badge border px-2.5 py-1.5 rounded-pill fw-medium text-capitalize ${conditionBadgeClass}`}
                  style={{fontSize: '12px'}}>
                    {item.condition_on_return || 'Good Condition'}
                  </span>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-person-circle text-muted mt-0.5"></i>
                    <div>
                      <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Borrower</small>
                      <span className="text-dark fw-medium">{item.borrower_name || "Guest User"}</span>
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-geo-alt-fill text-muted mt-0.5"></i>
                    <div>
                      <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Department</small>
                      <span className="text-dark fw-medium">{item.department || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-calendar-check text-muted mt-0.5"></i>
                    <div>
                      <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Issued Date</small>
                      <span className="text-dark fw-medium">
                        {new Date(item.issue_date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-arrow-return-right text-muted mt-0.5"></i>
                    <div>
                      <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Return Date</small>
                      <span className="text-dark fw-medium">
                        {item.return_date ? new Date(item.return_date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Processed'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-box-fill text-muted mt-0.5"></i>
                    <div>
                      <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Issued Quantity</small>
                      <span className="text-dark fw-bold">{item.quantity_issued || 1} Unit</span>
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-shield-check text-muted mt-0.5"></i>
                    <div>
                      <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Return Condition</small>
                      <span className={`fw-semibold ${isGood ? 'text-success' : isDamaged ? 'text-warning' : 'text-danger'}`}>
                        {item.condition_on_return || 'Excellent'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="modal-footer border-0 bg-light p-3 gap-2">
              <button 
                type="button" 
                className="btn btn-outline-secondary px-4 rounded-pill fw-medium"
                style={{ fontSize: '13px' }}
                onClick={onClose}  >
                Close
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}