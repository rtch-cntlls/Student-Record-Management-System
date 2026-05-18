'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

const COLORS = ["#0a2455", "#4b6584", "#a5b1c2", "#778ca3", "#fed330", "#26de81"];

export default function DepartmentChart() {
  const supabase = createBrowserSupabaseClient();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDepartmentData = async () => {
      try {
        setLoading(true);

        const { data, error } = await supabase
          .from('issuance')
          .select('department');

        if (error) throw error;

        if (data) {
          const deptCounts = {};

          data.forEach(record => {
            const dept = record.department || "General/Other";
            deptCounts[dept] = (deptCounts[dept] || 0) + 1;
          });

          const formattedData = Object.entries(deptCounts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

          setChartData(formattedData);
        }
      } catch (err) {
        console.error("Failed to compile department metrics:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDepartmentData();
  }, []);

  const totalCheckouts = chartData.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = totalCheckouts > 0 ? ((data.value / totalCheckouts) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-2 border-0 shadow-sm rounded-3 text-start small">
          <p className="mb-1 fw-bold text-custom text-uppercase small" style={{ fontSize: '10px' }}>{data.name}</p>
          <p className="mb-0 text-muted fw-medium">
            <span className="fw-bold text-dark">{data.value}</span> checkouts ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
        <div className="w-100 p-3 shadow-sm rounded bg-white border-0 d-flex flex-column justify-content-between" style={{ minHeight: '265px' }} aria-hidden="true">

        <div>
          <div className="placeholder col-4 placeholder-xs rounded bg-secondary opacity-25 mb-2"></div>
          <div className="placeholder col-6 placeholder-xs rounded bg-light d-block" style={{ height: '10px' }}></div>
        </div>
 
        <div className="d-flex flex-column align-items-center justify-content-center placeholder-glow my-auto">
          <div 
            className="placeholder rounded-circle bg-secondary opacity-10" 
            style={{ width: '105px', height: '105px' }}>
          </div>

          <div className="mt-4 d-flex gap-3 justify-content-center w-100 px-3">
            <span className="placeholder col-2 bg-light rounded" style={{ height: '10px' }}></span>
            <span className="placeholder col-2 bg-light rounded" style={{ height: '10px' }}></span>
            <span className="placeholder col-2 bg-light rounded" style={{ height: '10px' }}></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm rounded bg-white p-3 h-100 d-flex flex-column justify-content-between" style={{ minHeight: '320px' }}>
      <div>
        <h6 className="fw-bold mb-1 text-custom">Borrowing by Department</h6>
        <p className="text-muted small mb-3">Asset utilization mapped across school divisions</p>
      </div>

      {chartData.length === 0 ? (
        <div className="text-center py-5 text-muted small flex-grow-1 d-flex align-items-center justify-content-center">
          No departmental log metrics found.
        </div>
      ) : (
        <>
          <div className="position-relative mx-auto" style={{ width: '100%', height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="position-absolute top-50 start-50 translate-middle text-center pointer-events-none">
              <h4 className="fw-bold mb-0 text-custom">{totalCheckouts}</h4>
              <small className="text-muted style-xxs text-uppercase fw-semibold" style={{ fontSize: '9px' }}>Total Issuance</small>
            </div>
          </div>

          <div className="mt-3 overflow-auto max-vh-15">
            <div className="row g-2 px-1">
              {chartData.map((item, index) => {
                const percentage = ((item.value / totalCheckouts) * 100).toFixed(0);
                return (
                  <div className="col-6 d-flex align-items-center justify-content-between" key={item.name}>
                    <div className="d-flex align-items-center text-truncate me-2">
                      <span 
                        className="d-inline-block rounded-circle me-2 flex-shrink-0" 
                        style={{ width: '8px', height: '8px', backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="small text-muted text-truncate fw-medium">{item.name}</span>
                    </div>
                    <span className="small fw-bold text-dark text-end">{percentage}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}