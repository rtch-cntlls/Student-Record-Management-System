'use client';

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabaseClient";

export default function RecentReleased() {
  const supabase = createClient();
  const [recentData, setRecentData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('student_records')
          .select('id, full_name, created_at, status, updated_at')
          .eq('status', 'Released')
          .order('updated_at', { ascending: false })
          .limit(5);

        if (error) throw error;
        setRecentData(data || []);
      } catch (err) {
        console.error("Error fetching recent releases:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecent();
  }, []);

  const formatName = (name) => {
    if (!name) return "Unknown Student";
    return name
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="card shadow-sm border-0 rounded bg-white">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <p className="fw-bold text-muted mb-0 text-uppercase" style={{ letterSpacing: '1px' }}>
            Recent Released
          </p>
          <button className="btn btn-sm btn-outline-primary rounded-0 py-0" style={{ fontSize: '12px' }}>
            View All
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="small text-muted border-0">STUDENT NAME</th>
                <th className="small text-muted border-0 text-end">DATE RELEASED</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="2" className="text-center py-4">
                    <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                  </td>
                </tr>
              ) : recentData.length > 0 ? (
                recentData.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" 
                             style={{ width: '32px', height: '32px', fontSize: '12px' }}>
                          {(item.full_name?.charAt(0) || 'U').toUpperCase()}
                        </div>
                        <span className="fw-medium">{formatName(item.full_name)}</span>
                      </div>
                    </td>
                    <td className="text-end text-muted small">
                      {new Date(item.updated_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="2" className="text-center py-4 text-muted small">
                    <div className="text-center pb-3">
                        <img src="/images/empty.svg" alt="No records found" className="mb-3" width={80}/>
                        <p className="mb-0">No recent records found.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}