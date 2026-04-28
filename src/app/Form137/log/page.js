'use client';
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabaseClient";
import Sidebar from "../../../components/formSidebar";
import Header from "../../../components/header";

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('timestamp', { ascending: false });

      if (!error) setLogs(data);
      setLoading(false);
    };

    fetchLogs();
  }, [supabase]);

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1" style={{ backgroundColor: "#F9FAFB" }}>
        <Header />
        <main className="flex-grow-1 p-lg-4 p-3">
          
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h5 className="fw-bold mb-1 text-custom">System Audit Log</h5>
              <p className="text-muted small mb-0">Chronological security events and access history.</p>
            </div>
            <div className="text-end">
                <span className="badge bg-white text-dark border shadow-sm px-3 py-2 rounded-3">
                    <i className="bi bi-broadcast text-success me-2"></i>
                    Live Monitoring
                </span>
            </div>
          </div>

          <div className="card border shadow-sm rounded overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3 border-0 text-uppercase small fw-bold text-dark" style={{ width: '220px' }}>Timestamp</th>
                    <th className="border-0 text-uppercase small fw-bold text-dark">User</th>
                    <th className="border-0 text-uppercase small fw-bold text-dark">Activity</th>
                    <th className="border-0 text-uppercase small fw-bold text-dark text-end px-4">Device Used</th>
                  </tr>
                </thead>
                <tbody className="border-top-0">
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="text-center py-5">
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                        <div className="small text-muted mt-2">Loading audit trail...</div>
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-5 text-muted">No security events found.</td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3">
                          <div className="fw-semibold text-dark" style={{ fontSize: '14px' }}>
                            {new Date(log.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                          <div className="text-muted" style={{ fontSize: '11px' }}>
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>

                        <td>
                          <div className="d-flex align-items-center">
                            <div>
                              <div className="fw-bold text-dark" style={{ fontSize: '14px' }}>{log.email}</div>
                              <div className="font-monospace text-muted" style={{ fontSize: '10px' }}>ID: {log.user_id?.substring(0, 12)}</div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className={`badge rounded-pill fw-medium px-3 py-2 ${
                            log.action.toLowerCase().includes('fail') || log.action.toLowerCase().includes('delete') || log.action.toLowerCase().includes('out')
                            ? 'bg-danger-subtle text-danger border border-danger-subtle' 
                            : 'bg-success-subtle text-success border border-success-subtle'
                          }`} style={{ fontSize: '10px' }}>
                            {log.action.toUpperCase()}
                          </span>
                        </td>

                        <td className="text-end px-4">
                          <div className="text-muted mt-1" style={{ fontSize: '14px' }}>
                            <i className={`bi ${
                                log.device?.toLowerCase().includes('pc') || log.device?.toLowerCase().includes('mac') 
                                ? 'bi-laptop' 
                                : 'bi-phone'
                            } me-1`}></i>
                            {log.device || 'Web Client'}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}