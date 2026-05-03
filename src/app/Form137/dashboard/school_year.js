'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient  } from "@/utils/supabaseClient";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

export default function StudentSYChart() {
  const supabase = createBrowserSupabaseClient ();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);

    const fetchSYData = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('student_records')
          .select('sy_graduated')
          .not('sy_graduated', 'is', null);

        if (error) throw error;

        const counts = data.reduce((acc, curr) => {
          const sy = curr.sy_graduated || "Unknown";
          acc[sy] = (acc[sy] || 0) + 1;
          return acc;
        }, {});

        const formattedData = Object.keys(counts).map(key => ({
          sy: key,
          total: counts[key]
        })).sort((a, b) => a.sy.localeCompare(b.sy));

        setChartData(formattedData);
      } catch (err) {
        console.error("Error fetching chart data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSYData();
  }, []);

  if (!hasMounted) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div style={{ width: '100%', height: '400px' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <p className="fw-bold mb-0 text-muted text-uppercase" style={{ color: '#1e293b', letterSpacing: '1px' }}>
              Students per school year
            </p>
          </div>
          <div className="badge bg-light text-primary rounded-pill px-3 py-2 border">
            Total SY: {chartData.length}
          </div>
        </div>

        <div style={{ width: '100%', height: '300px', minHeight: '300px' }}>
          {loading ? (
            <div className="d-flex justify-content-center align-items-center h-100">
              <div className="spinner-border text-primary opacity-25" role="status"></div>
            </div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0a2455" stopOpacity={1} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="sy" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#0a2455', fontWeight: 500 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#0a2455' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                    padding: '10px 15px'
                  }}
                  itemStyle={{ color: '#6366f1', fontWeight: 'bold' }}
                  labelStyle={{ marginBottom: '4px', color: '#1e293b', fontWeight: 600 }}
                />
                <Bar 
                  dataKey="total" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                  fill="url(#barGradient)"
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fillOpacity={0.9}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="d-flex flex-column justify-content-center align-items-center h-100 text-muted">
              <img src="/images/empty.svg" alt="No records found" 
                className="mb-4" width={100} style={{ opacity: 0.5 }} />
              <p className="fw-bold">No records found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}