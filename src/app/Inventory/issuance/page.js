'use client';

import { useState } from "react";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import Link from "next/link";
import { useIssuance } from "../../hooks/useIssuance";

export default function IssuancePage() {

  const [activeTab, setActiveTab] = useState('active');

  const {
    currentItems, loading, searchQuery, setSearchQuery, selectedDept,
    setSelectedDept, departments, currentPage, setCurrentPage, totalPages, handleReturn,
  } = useIssuance(10, activeTab);

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold mb-0 text-custom">
                <i className="bi bi-journal-text me-2"></i>
                Issuance & Borrowing</h5>
              <p className="text-muted small mb-0">Track school assets currently in possession of staff/students</p>
            </div>
           
            <Link href="/Inventory/issuance/Create">
              <button className="btn bg-purple btn-sm shadow-sm text-white" style={{fontSize: '12px'}}>
                <i className="bi bi-plus-circle me-2"></i>New Issue Request
              </button>
            </Link>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 ${activeTab === 'active' ? 'text-custom border-bottom border-2 bg-secondary-subtle rounded-top-1' : 'text-muted'}`}
                style={{ color: activeTab === 'active' ? '#0a2455' : undefined, fontSize: '12px' }}
                onClick={() => { setActiveTab('active'); setCurrentPage(1); }} >
                <i className="bi bi-folder-check me-2"></i>Active Issuances
              </button>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 ${activeTab === 'history' ? 'text-custom border-bottom border-2 bg-secondary-subtle rounded-top-1' : 'text-muted'}`}
                style={{ color: activeTab === 'history' ? '#0a2455' : undefined, fontSize: '12px' }}
                onClick={() => { setActiveTab('history'); setCurrentPage(1); }}  >
                <i className="bi bi-clock-history me-2"></i>Return Logs
              </button>
            </div>

            <div className="d-flex gap-2">
              <div className="position-relative" style={{ maxWidth: "300px", width: "100%" }}>
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 me-3 text-muted"></i>
                <input 
                  type="text" 
                  className="form-control form-control-sm ps-4 border-0 shadow-sm" 
                  placeholder="Search borrower or item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="form-select form-select-sm border-0 shadow-sm w-auto"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}  >
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="card border-0 rounded-0 shadow-sm overflow-hidden">
            <div className="table-responsive">
              <table className="table align-middle mb-0" style={{ fontSize: '13px' }}>
                <thead className="bg-light text-uppercase">
                  <tr>
                    <th className="ps-4 py-3 text-secondary small fw-bold" style={{ width: '30%' }}>Item Details</th>
                    <th className="py-3 text-secondary small fw-bold" style={{ width: '20%' }}>Borrower</th>
                    <th className="py-3 text-secondary small fw-bold" style={{ width: '15%' }}>Department</th>
                    <th className="py-3 text-secondary small fw-bold" style={{ width: '15%' }}>Issued Date</th>
                    
                    {activeTab === 'active' ? (
                      <th className="py-3 text-secondary small fw-bold" style={{ width: '15%' }}>Due Date</th>
                    ) : (
                      <th className="py-3 text-secondary small fw-bold" style={{ width: '15%' }}>Returned Date</th>
                    )}
                    
                    {activeTab === 'history' && (
                      <th className="py-3 text-secondary small fw-bold" style={{ width: '15%' }}>Condition</th>
                    )}
                    
                    {activeTab === 'active' && (
                      <th className="py-3 text-secondary small fw-bold text-end pe-4" style={{ width: '10%' }}>Action</th>
                    )} 
                  </tr>
                </thead>
                <tbody className="border-0">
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
                  ) : currentItems.map(item => {
                    const isOverdue = activeTab === 'active' && new Date(item.due_date) < new Date();

                    const conditionColors = {
                      Good: "bg-success-subtle text-success border border-success-subtle",
                      Damaged: "bg-warning-subtle text-warning border border-warning-subtle",
                      Lost: "bg-danger-subtle text-danger border border-danger-subtle"
                    };
                    const badgeClass = conditionColors[item.condition_on_return] || "bg-light text-secondary border";

                    return (
                      <tr key={item.id} className="border-bottom align-middle hover-row">
                        <td className="ps-4 py-3">
                          <div className="d-flex align-items-center">
                            <img 
                              src={item.inventory?.image || "/placeholder.png"} 
                              width={36} 
                              height={36}
                              className="rounded object-fit-cover me-3 border bg-white" 
                              alt={item.inventory?.name || "Asset"} 
                            />
                            <div className="d-flex flex-column" style={{ maxWidth: '220px' }}>
                              <span className="fw-semibold text-dark text-truncate">{item.inventory?.name || "Unknown Asset"}</span>
                              <span className="text-muted small text-truncate">ID: #{item.inventory_id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="text-dark fw-medium">
                          <div className="d-flex align-items-center">
                            <div className="bg-purple text-dark rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>
                              <i className="bi bi-person"></i>
                            </div>
                            <span>{item.borrower_name || "Guest User"}</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-light text-secondary border fw-medium px-2 py-1" style={{ fontSize: '11px', borderRadius: '4px' }}>
                            {item.department}
                          </span>
                        </td>
                        <td className="text-secondary" style={{fontSize: '12px'}}>{new Date(item.issue_date).toLocaleDateString(undefined)}</td>

                        <td>
                          {activeTab === 'active' ? (
                            <span className={`d-inline-flex align-items-center ${isOverdue ? 'text-danger' : 'text-primary'}`}
                              style={{ fontSize: '11px' }}>
                              {new Date(item.due_date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                              {isOverdue && <i className="bi bi-exclamation-circle-fill ms-1" title="Overdue Submission"></i>}
                            </span>
                          ) : (
                            <span className="text-success" style={{fontSize: '12px'}}>
                              {item.return_date ? new Date(item.return_date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Processed'}
                            </span>
                          )}
                        </td>

                        {activeTab === 'history' && (
                          <td>
                            <span className={`badge px-2 py-1 rounded-3 bg-purple`} style={{ fontSize: '11px' }}>
                              {item.condition_on_return || "Unassigned"}
                            </span>
                          </td>
                        )}

                        <td className="pe-4 py-3 text-end">
                          {activeTab === 'active' && (
                            <button 
                              onClick={() => handleReturn(item.id, item.inventory_id)}
                              className={`btn btn-sm px-3 d-inline-flex align-items-center justify-content-center transition-all ${
                                isOverdue ? 'btn-danger shadow-sm' : 'bg-purple'
                              }`}
                              style={{ fontSize: '12px', borderRadius: '5px', height: '30px' }} >
                              <i className="bi bi-arrow-return-left me-2"></i>
                              Return
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {!loading && totalPages > 1 && (
              <div className="card-footer bg-white border-top py-3 px-4 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
                <span className="text-muted small">Showing Page <strong className="text-dark">{currentPage}</strong> of <strong className="text-dark">{totalPages}</strong></span>
                <nav>
                  <ul className="pagination pagination-sm mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button 
                        className="page-link border bg-white text-dark px-3 rounded-2 fw-medium" 
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} >
                        Previous
                      </button>
                    </li>
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button 
                        className="page-link border bg-white text-dark px-3 rounded-2 fw-medium" 
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} >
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
    </div>
  );
}