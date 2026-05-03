'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient  } from "@/utils/supabaseClient";

export default function Form137Cards() {
  const supabase = createBrowserSupabaseClient ();

  const [stats, setStats] = useState({
    total: { count: 0, growth: 0 },
    released: { count: 0, growth: 0 },
    pending: { count: 0, growth: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        const now = new Date();
        const firstOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const firstOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();

        const { data, error } = await supabase
          .from('student_records') 
          .select('status, created_at');

        if (error) throw error;

        if (data) {
          const getMetrics = (filterFn) => {
            const currentItems = data.filter(filterFn);
            const totalCount = currentItems.length;
            
            const thisMonth = currentItems.filter(i => i.created_at >= firstOfCurrentMonth).length;
            const lastMonth = currentItems.filter(i => i.created_at >= firstOfLastMonth && i.created_at < firstOfCurrentMonth).length;

            let growth = 0;
            if (lastMonth > 0) {
              growth = ((thisMonth - lastMonth) / lastMonth) * 100;
            } else if (thisMonth > 0) {
              growth = 100;
            }

            return { count: totalCount, growth };
          };

          setStats({
            total: getMetrics(() => true),
            released: getMetrics(i => i.status === "Released"),
            pending: getMetrics(i => i.status !== "Released"),
          });
        }
      } catch (err) {
        console.error("Failed to fetch record stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { 
      label: "Total Records", 
      value: stats.total.count, 
      growth: stats.total.growth,
      icon: 'bi bi-file-earmark-person', 
      iconBg: '#0a2455'
    },
    { 
      label: "Released", 
      value: stats.released.count, 
      growth: stats.released.growth,
      icon: 'bi bi-check-circle-fill', 
      iconBg: '#3da9fc'
    },
    { 
      label: "Pending", 
      value: stats.pending.count, 
      growth: stats.pending.growth,
      icon: 'bi bi-clock-history',  
      iconBg: '#6246ea'
    }
  ];

  return (
    <div className="row row-cols-1 g-3">
      {statCards.map((stat, index) => (
        <div className="col" key={index}>
          <div className="card shadow-sm border-0 p-1 rounded bg-white">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="small fw-bold text-uppercase mb-0 text-muted" style={{ letterSpacing: '0.5px' }}>
                    {stat.label}
                  </p>
                  <h4 className="fw-bold mb-0">
                    {loading ? (
                      <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                    ) : (
                      stat.value.toLocaleString()
                    )}
                  </h4>
                </div>
                <div 
                  className="rounded-3 d-flex align-items-center justify-content-center" 
                  style={{ width: '25px', height: '25px', backgroundColor: stat.iconBg }}>
                  <i className={`${stat.icon} text-white`}></i>
                </div>
              </div>

              <div className="mt-2 d-flex align-items-center">
                <span className={`small fw-bold ${
                  stat.growth > 0 ? 'text-success' : stat.growth < 0 ? 'text-danger' : 'text-muted'
                }`}>
                  <i className={`bi ${
                    stat.growth > 0 ? 'bi-arrow-up-short' : stat.growth < 0 ? 'bi-arrow-down-short' : 'bi-dash'
                  } me-1`}></i>
                  {Math.abs(stat.growth).toFixed(0)}%
                </span>
                <span className="text-muted" style={{ fontSize: '0.75rem', marginLeft: '5px' }}>
                  since last month
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}