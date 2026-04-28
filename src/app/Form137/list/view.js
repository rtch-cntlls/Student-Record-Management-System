'use client';

export default function DocumentModal({ isOpen, onClose, docUrl }) {
  if (!isOpen) return null;

  const isPdf = docUrl?.toLowerCase().endsWith('.pdf');

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-0 bg-light rounded-top-4">
            <h5 className="modal-title fw-bold">Document Preview</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body p-0 d-flex justify-content-center align-items-center bg-dark-subtle" 
               style={{ height: '70vh', overflow: 'auto' }}>
            {isPdf ? (
              <embed
                src={`${docUrl}#view=FitW`}
                type="application/pdf"
                width="100%"
                height="100%"
              />
            ) : (
              <img
                src={docUrl}
                className="img-fluid"
                alt="Document Preview"
                style={{ maxHeight: '100%', objectFit: 'contain' }}
              />
            )}
          </div>

          <div className="modal-footer border-0">
            <button className="btn btn-outline-danger px-4 shadow-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}