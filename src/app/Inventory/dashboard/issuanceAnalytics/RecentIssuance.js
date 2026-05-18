'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function RecentIssuancePage() {
  const supabase = createBrowserSupabaseClient();
  
  const [issuances, setIssuances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentIssuances = async () => {
      try {
        setLoading(true);
        
        const { data, error } = await supabase
          .from('issuance')
          .select(`
            id, 
            borrower_name, 
            issue_date,
            department,
            inventory ( name )
          `)
          .order('issue_date', { ascending: false })
          .limit(10);

        if (error) throw error;
        if (data) setIssuances(data);
      } catch (err) {
        console.error("Failed to fetch recent issuances:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentIssuances();
  }, []);

  return (
    <div className="container-fluid px-0">
      <div className="card border-0 rounded shadow-sm bg-white overflow-hidden">

        <div className="card-header bg-white border-bottom border-light ">
          <h6 className="mb-1 fw-bold text-dark">Recent Issuances</h6>
          <p className="m-0 text-muted small">A quick look at the latest items checked out.</p>
        </div>

        <div className="card-body p-0">
            <div className="table-responsive overflow-y-auto" style={{ maxHeight: '200px' }}>
                <table className="table table-sm table-hover align-middle mb-0 text-nowrap">
                    <thead className="table-light text-uppercase tracking-wider sticky-top z-1" style={{ fontSize: '0.7rem' }}>
                        <tr>
                        <th className="ps-3 py-2 text-muted fw-bold">Item Name</th>
                        <th className="py-2 text-muted fw-bold">Borrower</th>
                        <th className="py-2 text-muted fw-bold">Department</th>
                        <th className="pe-3 py-2 text-muted fw-bold">Issued Date</th>
                        </tr>
                    </thead>
                    <tbody style={{ fontSize: '0.75rem' }}>
                        {loading ? (
                        <tr>
                            <td colSpan={3} className="text-center py-4 text-muted">
                            <div className="spinner-border spinner-border-sm text-secondary me-2" role="status" style={{ width: '0.8rem', height: '0.8rem' }}></div>
                            <span>Loading logs...</span>
                            </td>
                        </tr>
                        ) : issuances.length === 0 ? (
                        <tr>
                            <td colSpan={4} className="text-center py-4 text-muted small">
                            <i className="bi bi-inbox fs-5 d-block mb-1 text-muted opacity-50"></i>
                            No records found.
                            </td>
                        </tr>
                        ) : (
                        issuances.map((record) => (
                            <tr key={record.id} className="align-middle">
                            <td className="ps-3 py-2 fw-semibold text-dark">
                                {record.inventory?.name || "Unspecified Item"}
                            </td>
                            <td>
                              <span className="badge bg-light text-secondary border fw-medium px-2 py-1" style={{ fontSize: '11px', borderRadius: '4px' }}>
                                {record.department}
                              </span>
                            </td>
                            <td className="py-2">
                                <div className="d-flex align-items-center">
                                  <div className="bg-purple text-dark rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>
                                      <i className="bi bi-person"></i>
                                  </div>
                                  <span>{record.borrower_name || "Guest User"}</span>
                                </div>
                            </td>

                            <td className="pe-3 py-2 text-muted">
                                {record.issue_date 
                                ? new Date(record.issue_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                                : "—"
                                }
                            </td>
                            </tr>
                        ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
}