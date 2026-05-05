'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from 'recharts';

export default function MonthlyInfluxChart() {
  const supabase = createBrowserSupabaseClient();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await supabase.from('inventory').select('created_at');

        const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        const initialCounts = monthLabels.reduce((acc, month) => {
          acc[month] = 0;
          return acc;
        }, {});

        if (data) {
          data.forEach(item => {
            const date = new Date(item.created_at);
            const monthName = monthLabels[date.getMonth()];
            initialCounts[monthName] += 1;
          });
        }

        const formattedData = monthLabels.map(month => ({
          month: month,
          count: initialCounts[month]
        }));

        setChartData(formattedData);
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
      <h6 className="px-3 pt-2 text-muted small fw-bold">Inventory Influx</h6>
      <div style={{ width: '100%', height: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0a2455" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#0a2455" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="month" 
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
              contentStyle={{ 
                borderRadius: '8px', 
                border: 'none', 
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                fontSize: '12px'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="count" 
              stroke="#0a2455" 
              fillOpacity={1} 
              fill="url(#colorCount)" 
              strokeWidth={2}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}