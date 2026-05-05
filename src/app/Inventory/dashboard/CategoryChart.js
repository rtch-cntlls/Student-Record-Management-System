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

  if (loading) {
    return (
      <div className="w-100 py-2 shadow-sm rounded bg-white" aria-hidden="true">
      <div className="px-3 pt-2 mb-4">

        <div className="placeholder col-4 placeholder-xs rounded bg-secondary opacity-25"></div>
      </div>

      <div className="px-3 d-flex align-items-end justify-content-between placeholder-glow" style={{ height: 100 }}>
        {[30, 45, 40, 60, 55, 80, 70, 85, 60, 50, 40, 35].map((h, i) => (
          <div 
            key={i} 
            className="placeholder bg-secondary opacity-10" 
            style={{ width: '6%', height: `${h}%`, borderRadius: '2px' }}
          ></div>
        ))}
      </div>

      <div className="px-3 mt-2 d-flex justify-content-between">
        <div className="placeholder col-1 bg-light"></div>
        <div className="placeholder col-1 bg-light"></div>
        <div className="placeholder col-1 bg-light"></div>
      </div>
    </div>
    );
  }

  return (
    <div className="w-100 py-2 shadow-sm rounded bg-white">
      <h6 className="px-3 pt-2 text-muted small fw-bold">Category Distributions</h6>
      <div style={{ width: '100%', height: 160 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#999', fontSize: 10 }}
              interval={0}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#999', fontSize: 10 }} 
            />
            <Tooltip
              cursor={{ fill: '#f8f9fa' }}
              contentStyle={{ 
                borderRadius: '8px', 
                border: 'none', 
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                fontSize: '12px'
              }}
            />
            <Bar 
              dataKey="totalQty" 
              fill="#0a2455" 
              radius={[3, 3, 0, 0]} 
              barSize={24} 
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}