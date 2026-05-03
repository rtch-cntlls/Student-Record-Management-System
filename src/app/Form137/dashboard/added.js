'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient  } from "@/utils/supabaseClient";

export default function RecentAdded() {
  const supabase = createBrowserSupabaseClient ();
  const [recentData, setRecentData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentAdded = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('student_records')
          .select('id, full_name, sy_graduated, created_at, status')
          .order('created_at', { ascending: false })
          .limit(5);

        if (error) throw error;
        setRecentData(data || []);
      } catch (err) {
        console.error("Error fetching recent additions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentAdded();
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
          <p className="fw-bold mb-0 text-muted text-uppercase" style={{ letterSpacing: '1px' }}>
            Recently Added Records
          </p>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="small text-muted border-0">STUDENT NAME</th>
                <th className="small text-muted border-0 text-center">STATUS</th>
                <th className="small text-muted border-0 text-end">DATE ADDED</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3" className="text-center py-4">
                    <div className="spinner-border spinner-border-sm text-success" role="status"></div>
                  </td>
                </tr>
              ) : recentData.length > 0 ? (
                recentData.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-purple rounded-circle d-flex align-items-center justify-content-center me-2 text-white" 
                             style={{ width: '32px', height: '32px', fontSize: '12px', backgroundColor: '#6f42c1' }}>
                          {(item.full_name?.charAt(0) || 'U').toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-medium">
                            {formatName(item.full_name)}
                          </div>
                          <div className="text-muted" style={{ fontSize: '10px' }}>S.Y. {item.sy_graduated}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-center">
                      <span className={`badge rounded-pill ${item.status === 'Released' ? 'bg-success' : 'bg-warning text-dark'}`} style={{ fontSize: '10px' }}>
                        {item.status}
                      </span>
                    </td>
                    <td className="text-end text-muted small">
                      {new Date(item.created_at).toLocaleDateString('en-PH', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center py-4 text-muted small pb-5">
                    <img src="/images/empty.svg" alt="No records found" className="w-64 h-64 mb-4 mt-2" width={100}/>
                    <p>No records found.</p>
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