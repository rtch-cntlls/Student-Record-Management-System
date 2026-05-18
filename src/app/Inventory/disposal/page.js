'use client';

import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import { useDisposal } from "../../hooks/useDisposal";

export default function DisposalPage() {
  const {
    currentLogs,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
  } = useDisposal(10);

  const getReasonBadgeClass = (reason) => {
    switch (reason) {
      case 'Broken Beyond Repair': return 'bg-danger-subtle text-danger border-danger-subtle';
      case 'Stolen': return 'bg-dark-subtle text-dark border-dark-subtle';
      case 'Sold': return 'bg-success-subtle text-success border-success-subtle';
      case 'Donated': return 'bg-info-subtle text-info border-info-subtle';
      default: return 'bg-light text-dark';
    }
  };

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="fw-bold mb-0 text-custom" style={{ color: '#0a2455' }}>
                <i className="bi bi-trash3-fill me-1 text-custom"></i>Disposal & Write-off Registry
              </h5>
              <p className="text-muted small mb-0">Permanent audit trail and de-registration records for decommissioned school property</p>
            </div>
          </div>

          <div className="d-flex gap-2 mb-4">
            <div className="position-relative" style={{ maxWidth: "350px", width: "100%" }}>
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted"></i>
              <input 
                type="text" 
                className="form-control form-control-sm ps-4 border-0 shadow-sm" 
                placeholder="Search by asset name, reason, or remarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0 bg-white shadow-sm">
              <thead className="">
                <tr>
                  <th className="ps-4 py-3 text-muted small fw-bold">DECOMMISSIONED ASSET</th>
                  <th className="py-3 text-muted small fw-bold">ASSET REF ID</th>
                  <th className="py-3 text-muted small fw-bold">DISPOSAL CLASSIFICATION</th>
                  <th className="py-3 text-muted small fw-bold">AUDIT MEMO / REMARKS</th>
                  <th className="py-3 text-muted small fw-bold pe-4">AUTHORIZATION DATE</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="text-center py-5 text-muted">Loading disposal registry files...</td></tr>
                ) : currentLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-5 text-secondary">
                        <div className="py-4">
                          <i className="bi bi-inbox fs-1 d-block mb-3 text-secondary opacity-50"></i>
                          <h6 className="fw-semibold text-dark mb-1">No Data Available</h6>
                          <p className="small mb-0">
                            {searchQuery ? "No matching records found." : "Disposal ledger clear. No historic property removals logged."}
                          </p>
                        </div>
                      </td>
                    </tr>
                ) : currentLogs.map(log => (
                  <tr key={log.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center">
                        <img 
                          src={log.inventory?.image || "/placeholder.png"} 
                          width={38} 
                          height={38}
                          className="rounded me-3 border object-fit-cover" 
                          alt="" 
                        />
                        <div>
                          <span className="fw-bold d-block text-dark">{log.asset_name}</span>
                        </div>
                      </div>
                    </td>

                    <td className="small text-muted font-monospace">
                      {log.inventory_id ? `${log.inventory_id.substring(0, 8)}...` : 'N/A'}
                    </td>

                    <td>
                      <span className={`badge border px-2.5 py-1.5 fw-semibold ${getReasonBadgeClass(log.disposal_reason)}`} style={{ fontSize: '11px' }}>
                        {log.disposal_reason}
                      </span>
                    </td>

                    <td style={{ maxWidth: '300px' }}>
                      <span className="text-muted small d-block text-truncate" title={log.remarks}>
                        {log.remarks || 'No detailed documentation added.'}
                      </span>
                    </td>

                    <td className="small text-dark fw-medium pe-4">
                      {new Date(log.authorized_date).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && totalPages > 1 && (
            <div className="mt-4 px-2 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
              <small className="text-muted">Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></small>
              <nav>
                <ul className="pagination pagination-sm mb-0 gap-1">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button 
                      className="page-link border-0 bg-white text-dark px-3 rounded shadow-sm" 
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    >
                      Prev
                    </button>
                  </li>
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button 
                      className="page-link border-0 bg-white text-dark px-3 rounded shadow-sm" 
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    >
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}