'use client';

import { useState } from "react";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import { useMaintenance } from "../../hooks/useMaintenance";
import MaintenanceDetailsModal from "./View"; 

export default function MaintenancePage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedLog, setSelectedLog] = useState(null);

  const {
    currentItems,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
    handleUpdateStatus,
    handleDecommissionAsset,
  } = useMaintenance(10, activeTab);

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold mb-0 text-custom">
                <i className="bi bi bi-wrench-adjustable me-2"></i>
                Maintenance & Repairs
                </h5>
              <p className="text-muted small mb-0">Manage technical inspections, servicing, and structural equipment repairs</p>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 ${activeTab === 'pending' ? 'text-custom border-bottom border-2 bg-secondary-subtle rounded-top-1' : 'text-muted'}`}
                style={{ color: activeTab === 'pending' ? '#0a2455' : undefined, fontSize: '12px' }}
                onClick={() => { setActiveTab('pending'); setCurrentPage(1); }} >
                <i className="bi bi-gear-wide-connected me-2"></i>Active Maintenance
              </button>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 ${activeTab === 'resolved' ? 'text-custom border-bottom border-2 bg-secondary-subtle rounded-top-1' : 'text-muted'}`}
                style={{ color: activeTab === 'resolved' ? '#0a2455' : undefined, fontSize: '12px' }}
                onClick={() => { setActiveTab('resolved'); setCurrentPage(1); }}  >
                <i className="bi bi-archive-fill me-2"></i>Repair History
              </button>
            </div>

            <div className="position-relative" style={{ maxWidth: "300px", width: "100%" }}>
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted"></i>
              <input 
                type="text" 
                className="form-control form-control-sm ps-4 border-0 shadow-sm" 
                placeholder="Search asset or issues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-0 overflow-hidden">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4 py-3 text-muted small fw-bold">TARGET ASSET</th>
                    <th className="py-3 text-muted small fw-bold">STATUS</th>
                    
                    {activeTab === 'pending' ? (
                      <>
                        <th className="py-3 text-muted small fw-bold">ISSUE DESCRIPTION</th>
                        <th className="py-3 text-muted small fw-bold">LOGGED DATE</th>
                        <th className="py-3 text-muted small fw-bold text-end pe-4">MANAGEMENT ACTIONS</th>
                      </>
                    ) : (
                      <>
                        <th className="py-3 text-muted small fw-bold">LOGGED DATE</th>
                        <th className="py-3 text-muted small fw-bold text-end pe-4">ACTIONS</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-secondary">
                        <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                        <span>Loading records...</span>
                      </td>
                    </tr>
                  ) : currentItems.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-secondary">
                        <div className="py-4">
                          <i className="bi bi-inbox fs-1 d-block mb-3 text-secondary opacity-50"></i>
                          <h6 className="fw-semibold text-dark mb-1">No Data Available</h6>
                          <p className="text-muted small mb-0">
                            {searchQuery 
                              ? "No matching asset allocations found for your queries." 
                              : activeTab === 'active' ? "There are currently no active asset allocations." : "Historical log register is empty."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : currentItems.map(log => {
                    const badgeClasses = {
                      'Pending Inspection': "bg-warning-subtle text-warning border-warning-subtle",
                      'In Repair': "bg-info-subtle text-info border-info-subtle",
                      'Resolved': "bg-success-subtle text-success border-success-subtle",
                      'Disposed': "bg-danger-subtle text-danger border-danger-subtle"
                    };
                    const badgeClass = badgeClasses[log.status] || "bg-light text-dark";

                    return (
                      <tr key={log.id}>
                        <td className="ps-4">
                          <div className="d-flex align-items-center">
                            <img src={log.inventory?.image || "/placeholder.png"} width={40} className="rounded me-3 border" alt="" />
                            <div>
                              <span className="fw-bold d-block text-dark">{log.inventory?.name}</span>
                              <span className="text-muted" style={{fontSize: '11px'}}>ID: {log.inventory_id.substring(0,8)}...</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className={`badge border px-2.5 py-1.5 fw-semibold bg-purple`} style={{ fontSize: '11px' }}>
                            {log.status}
                          </span>
                        </td>

                        {activeTab === 'pending' ? (
                          <>
                            <td style={{ maxWidth: '240px' }}>
                              <span className="text-dark small d-block text-truncate" title={log.issue_description}>
                                {log.issue_description}
                              </span>
                            </td>

                            <td className="small text-muted">{new Date(log.created_at).toLocaleDateString()}</td>

                            <td className="pe-4 py-3 text-end">
                              <div className="d-inline-flex gap-2">
                                <button 
                                  onClick={() => handleUpdateStatus(log.id, log.status, log.inventory_id)}
                                  className={`btn btn-sm px-2.5 rounded-2 fw-semibold d-inline-flex align-items-center ${
                                    log.status === 'Pending Inspection' ? 'btn-outline-primary' : 'btn-outline-success'
                                  }`}
                                  style={{ fontSize: '11.5px' }} >
                                  <i className={`bi ${log.status === 'Pending Inspection' ? 'bi-hammer' : 'bi-check-circle-fill'} me-2`}></i>
                                  {log.status === 'Pending Inspection' ? 'Begin Repair' : 'Resolved'}
                                </button>

                                <button 
                                  onClick={() => handleDecommissionAsset(log.id, log.inventory_id, log.inventory?.name)}
                                  className="btn btn-sm btn-outline-danger px-2.5 rounded-2 fw-semibold d-inline-flex align-items-center"
                                  style={{ fontSize: '11.5px' }} >
                                  <i className="bi bi-trash3-fill me-2"></i>
                                  Dispose
                                </button>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="small text-muted fw-semibold">
                              {log.completion_date ? new Date(log.completion_date).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="pe-4 py-3 text-end">
                              <button 
                                onClick={() => setSelectedLog(log)}
                                className="btn btn-sm bg-print px-2.5 d-inline-flex align-items-center"
                                style={{ fontSize: '11.5px' }}
                              >
                                <i className="bi bi-eye-fill me-1"></i> View Details
                              </button>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {!loading && totalPages > 1 && (
              <div className="card-footer bg-white border-top-0 py-3 px-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                <small className="text-muted">Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></small>
                <nav>
                  <ul className="pagination pagination-sm mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button className="page-link border-0 bg-light text-dark px-3 rounded" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}>Prev</button>
                    </li>
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link border-0 bg-light text-dark px-3 rounded" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}>Next</button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      <MaintenanceDetailsModal 
        log={selectedLog} 
        onClose={() => setSelectedLog(null)} 
      />
    </div>
  );
}