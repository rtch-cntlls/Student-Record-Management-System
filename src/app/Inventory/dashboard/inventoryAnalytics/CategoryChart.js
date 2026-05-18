'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from 'recharts';

export default function CompactChart() {
  const supabase = createBrowserSupabaseClient();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await supabase.from('inventory').select('category, quantity');
        if (data) {
          const grouped = data.reduce((acc, item) => {
            const cat = item.category || 'Misc';
            acc[cat] = (acc[cat] || 0) + Number(item.quantity);
            return acc;
          }, {});
          setChartData(Object.entries(grouped).map(([name, totalQty]) => ({ name, totalQty })));
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border-0 shadow-sm rounded-3 text-start small">
          <p className="mb-1 text-muted fw-bold text-uppercase" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
            {payload[0].payload.name}
          </p>
          <p className="mb-0 fw-bold text-custom">
            <i className="bi bi-box-seam me-2 text-primary"></i>
            Quantity: <span className="text-dark">{payload[0].value.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="w-100 p-3 shadow-sm rounded bg-white border-0" style={{ minHeight: '235px' }} aria-hidden="true">

        <div className="mb-4">
          <div className="placeholder col-4 placeholder-xs rounded bg-secondary opacity-25 mb-2"></div>
          <div className="placeholder col-6 placeholder-xs rounded bg-light d-block" style={{ height: '10px' }}></div>
        </div>

        <div className="px-2 d-flex align-items-end justify-content-between placeholder-glow" style={{ height: 110 }}>
          {[35, 55, 45, 75, 60, 90, 70, 85, 65, 55, 45, 35].map((h, i) => (
            <div 
              key={i} 
              className="placeholder bg-secondary opacity-10" 
              style={{ width: '5%', height: `${h}%`, borderRadius: '3px 3px 0 0' }}
            ></div>
          ))}
        </div>

        <div className="px-2 mt-2 d-flex justify-content-between">
          <div className="placeholder col-1 bg-light rounded" style={{ height: '8px' }}></div>
          <div className="placeholder col-1 bg-light rounded" style={{ height: '8px' }}></div>
          <div className="placeholder col-1 bg-light rounded" style={{ height: '8px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-100 p-3 shadow-sm rounded bg-white border-0 d-flex flex-column justify-content-between" style={{ minHeight: '235px' }}>
      
      <div className="mb-3">
        <h6 className="text-custom fw-bold mb-1">Inventory Category Distributions</h6>
        <p className="text-muted small mb-0">Total physical stock volume aggregated by item asset class</p>
      </div>

      {chartData.length === 0 ? (
        <div className="text-center py-5 text-muted small my-auto">
          <i className="bi bi-folder-x d-block fs-3 mb-2 opacity-50"></i>
          No active stock categories found.
        </div>
      ) : (

        <div className="flex-grow-1" style={{ width: '100%', height: 150 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6c757d', fontSize: 10, fontWeight: 500 }}
                interval={0}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6c757d', fontSize: 10 }} 
              />
              <Tooltip
                cursor={{ fill: '#f8f9fa', opacity: 0.6 }}
                content={<CustomTooltip />}
              />
              <Bar 
                dataKey="totalQty" 
                fill="#0a2455" 
                radius={[4, 4, 0, 0]}
                barSize={24} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}