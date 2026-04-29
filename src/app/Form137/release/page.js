'use client'

import { useState, useEffect, useMemo } from 'react';
import Sidebar from "../../../components/formSidebar";
import Header from "../../../components/header";
import { createClient } from '@/utils/supabaseClient'; 
import Swal from 'sweetalert2';

  export default function ReleasedRecords() {
    const supabase = createClient();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 10; 

    useEffect(() => {
      const loadLogs = async () => {
        setLoading(true);
        try {
          const { data, error } = await supabase
            .from('released_logs')
            .select('*')
            .order('released_at', { ascending: false });

          if (error) throw error;
          setLogs(data || []);
        } catch (error) {
          Swal.fire({ title: "Error", text: "Failed to load history.", icon: "error" });
        } finally {
          setLoading(false);
        }
      };
      loadLogs();
    }, []);

    useEffect(() => {
      setCurrentPage(1);
    }, [searchTerm]);

    const filteredLogs = useMemo(() => {
      return logs.filter(log => 
        (log.student_name || "").toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [logs, searchTerm]);

  const totalPages = Math.ceil(filteredLogs.length / recordsPerPage);
  
  const currentRecords = useMemo(() => {
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
    return filteredLogs.slice(indexOfFirstRecord, indexOfLastRecord);
  }, [filteredLogs, currentPage]);

  return (
    <div className="d-flex min-vh-100 bg-light">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1">
        <Header />
        
        <main className="flex-grow-1 p-3 p-lg-4">
          <div className="container-fluid p-0">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h5 className="fw-bold text-dark mb-0">Release History</h5>
                  <span className="badge rounded-pill bg-white text-success border shadow-sm px-3">
                    {filteredLogs.length} Total
                  </span>
                </div>
                <p className="text-muted small mb-0">Verified audit trail of all issued Form 137 documents.</p>
              </div>

              <div className="position-relative" style={{ maxWidth: "350px", width: "100%" }}>
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                <input 
                  type="text" 
                  className="form-control ps-5 shadow-sm" 
                  placeholder="Filter by student name..."
                  style={{ borderRadius: '10px', fontSize: '0.9rem' }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="card border shadow-sm rounded-0overflow-hidden">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="bg-white sticky-top shadow-sm" style={{ zIndex: 10 }}>
                    <tr>
                      <th className="ps-4 py-3 text-secondary small text-uppercase fw-bold" style={{ width: '45%' }}>Student Name</th>
                      <th className="py-3 text-secondary small text-uppercase fw-bold text-center">Type</th>
                      <th className="text-end pe-4 py-3 text-secondary small text-uppercase fw-bold">Date & Time of Release</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {loading ? (
                      <tr>
                        <td colSpan="3" className="py-5">
                          <div className="d-flex flex-column align-items-center justify-content-center">
                            <div className="spinner-border text-success mb-3" role="status" style={{ width: '2rem', height: '2rem' }}></div>
                            <span className="text-muted small">Loading history...</span>
                          </div>
                        </td>
                      </tr>
                    ) : filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center py-5">
                          <div className="py-5">
                            <i className="bi bi-clock-history display-1 text-light-emphasis"></i>
                            <h5 className="mt-3 text-dark fw-semibold">No records found</h5>
                            <p className="text-muted small">Try adjusting your search or check back later.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      currentRecords.map((log) => (
                        <tr key={log.id} className="border-bottom">
                          <td className="ps-4 py-3">
                            <div className="d-flex align-items-center">
                              <div className="flex-shrink-0">
                                <div className="avatar-box bg-light border rounded-3 d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}>
                                  <i className="bi bi-person-check text-custom fs-5"></i>
                                </div>
                              </div>
                              <div className="ms-3">
                                <div className="text-dark fw-bold text-capitalize" style={{ fontSize: '12px' }}>
                                  {log.student_name?.toUpperCase() || "Unknown Student"}
                                </div> 
                                <div className="text-muted small">Ref: #{log.id.toString().padStart(5, '0')}</div>
                              </div>
                            </div>
                          </td>
                          <td className="text-center">
                            <span className={`badge rounded-pill fw-medium px-3 py-2 ${
                              log.action_type === 'Re-issued' ? 'bg-info-subtle text-info' : 'bg-success-subtle text-success'
                            }`} style={{ fontSize: '0.75rem' }}>
                              {log.action_type || 'Released'}
                            </span>
                          </td>
                          <td className="text-end pe-4">
                            <div className="d-flex flex-column align-items-end">
                              <span className="text-dark fw-semibold small">
                                {log.released_at ? new Date(log.released_at).toLocaleDateString('en-PH', {
                                  month: 'short', day: 'numeric', year: 'numeric'
                                }) : '—'}
                              </span>
                              <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                <i className="bi bi-clock me-1"></i>
                                {log.released_at ? new Date(log.released_at).toLocaleTimeString('en-PH', { 
                                  hour: '2-digit', minute: '2-digit' 
                                }) : ''}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {!loading && totalPages > 1 && (
                <div className="card-footer bg-white border-top-0 py-3 px-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                  <small className="text-muted">Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></small>
                  <nav>
                    <ul className="pagination pagination-sm mb-0 gap-1">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light text-dark px-3" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Prev</button>
                      </li>
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light text-dark px-3" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}