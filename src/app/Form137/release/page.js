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
        Swal.fire({ title: "Error", text: "Failed to load release history.", icon: "error" });
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const searchStr = (log.student_name || "").toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    });
  }, [logs, searchTerm]);

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1 bg-light" style={{ backgroundColor: "#F9FAFB" }}>
        <Header />
        <main className="flex-grow-1 p-lg-4">
          <div className="mx-auto">
            <div className="mb-3">
              <div className="d-flex align-items-center gap-2 mb-1">
                <h5 className="fw-bold text-custom mb-0">Released Records</h5>
                <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3">
                  {filteredLogs.length} Records
                </span>
              </div>
              <p className="text-muted small">Historical log of all Form 137 documents issued to students.</p>
            </div>

            <div className="mb-3">
              <div className="input-group shadow-sm border rounded-pill overflow-hidden" 
                  style={{ maxWidth: "450px", backgroundColor: "#fff" }}>
                  <span className="input-group-text bg-white border-0 pe-1 ps-3">
                    <i className="bi bi-search text-muted" style={{ fontSize: '0.85rem' }}></i>
                  </span>
                  <input type="text" className="form-control border-0 shadow-none py-2 ps-2"
                    placeholder="Search released students..."
                    style={{ fontSize: '0.85rem', height: '40px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)} /> 
              </div>
            </div>

            <div className="card shadow-sm rounded border overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th className="ps-4 py-3 text-dark small text-uppercase fw-bold">Student Name</th>
                      <th className="py-3 text-dark small text-uppercase fw-bold text-center">Action Type</th>
                      <th className="text-end pe-4 py-3 text-dark small text-uppercase fw-bold">Released On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="3" className="text-center py-5">
                          <div className="spinner-border text-success"></div>
                        </td>
                      </tr>
                    ) : filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center py-5 text-muted">
                          <i className="bi bi-inbox fs-1"></i>
                          <p className="mt-2">No records found.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center">
                              <div className="avatar-circle me-3 bg-success text-white d-flex align-items-center justify-content-center rounded-circle" 
                                   style={{ width: '38px', height: '38px', border: '1px solid #d1e7dd' }}>
                                <i className="bi bi-file-earmark-check"></i>
                              </div>
                              <div>
                                <div className="text-dark fw-semibold text-capitalize">
                                  {log.student_name?.toUpperCase() || "N/A"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="text-center">
                                {log.action_type || 'Released'}
                          </td>
                          <td className="text-end pe-4">
                            <div className="d-flex flex-column align-items-end">
                              <span className="text-dark fw-medium small">
                                {log.released_at ? new Date(log.released_at).toLocaleDateString('en-PH', {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric'
                                }) : 'N/A'}
                              </span>
                              <span className="text-muted" style={{ fontSize: '0.7rem' }}>
                                {log.released_at ? new Date(log.released_at).toLocaleTimeString('en-PH', { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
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
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}