'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer 
} from "recharts";

export default function CombinedInventoryTrends() {
  const supabase = createBrowserSupabaseClient();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCombinedData = async () => {
      try {
        setLoading(true);

        const currentYear = new Date().getFullYear();
        const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        const analyticsMap = monthLabels.reduce((acc, month) => {
          acc[month] = { Influx: 0, Demand: 0 };
          return acc;
        }, {});

        const [inventoryResult, issuanceResult] = await Promise.all([
          supabase.from('inventory').select('created_at'),
          supabase.from('issuance').select('created_at')
        ]);

        if (inventoryResult.error) throw inventoryResult.error;
        if (issuanceResult.error) throw issuanceResult.error;

        if (inventoryResult.data) {
          inventoryResult.data.forEach(item => {
            if (!item.created_at) return;
            const date = new Date(item.created_at);
            if (date.getFullYear() === currentYear) {
              const monthName = monthLabels[date.getMonth()];
              analyticsMap[monthName].Influx += 1;
            }
          });
        }

        if (issuanceResult.data) {
          issuanceResult.data.forEach(loan => {
            if (!loan.created_at) return;
            const date = new Date(loan.created_at);
            if (date.getFullYear() === currentYear) {
              const monthName = monthLabels[date.getMonth()];
              analyticsMap[monthName].Demand += 1;
            }
          });
        }

        const formattedData = monthLabels.map(month => ({
          month,
          "New Stock": analyticsMap[month].Influx,
          "Checkouts": analyticsMap[month].Demand
        }));

        setChartData(formattedData);
      } catch (err) {
        console.error("Failed to compile synchronized inventory metrics:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCombinedData();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border-0 shadow-sm rounded-3 text-start small">
          <p className="mb-1 text-muted fw-bold text-uppercase style-xs" style={{ fontSize: '10px' }}>
            {label} Trend Snapshot
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="mb-0 fw-bold" style={{ color: entry.color }}>
              <i className={`bi ${entry.name === 'Checkouts' ? 'bi-box-arrow-up' : 'bi-plus-circle'} me-2`}></i>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="w-100 py-3 px-3 shadow-sm rounded bg-white" aria-hidden="true">
        <div className="mb-4">
          <div className="placeholder col-3 placeholder-xs rounded bg-secondary opacity-25"></div>
        </div>
        <div className="d-flex align-items-end justify-content-between placeholder-glow" style={{ height: 180 }}>
          {[35, 50, 45, 70, 60, 90, 75, 80, 65, 55, 45, 35].map((h, i) => (
            <div key={i} className="placeholder bg-secondary opacity-10" style={{ width: '5%', height: `${h}%`, borderRadius: '2px' }}></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-100 p-3 shadow-sm rounded bg-white">
      <div className="mb-3">
        <h6 className="text-custom fw-bold mb-1">Asset Lifecycle & Flow Trends</h6>
        <p className="text-muted small mb-0">Correlating newly cataloged inventory entries against execution loan spikes</p>
      </div>

      <div style={{ width: '100%', height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>

              <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0a2455" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#0a2455" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorInflux" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6c757d" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#6c757d" stopOpacity={0}/>
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#6c757d', fontSize: 11 }}
              interval={0} 
            />
            <YAxis 
              allowDecimals={false}
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#6c757d', fontSize: 11 }} 
            />
            
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '12px', paddingLeft: '25px' }}
            />

            <Area 
              type="monotone" 
              dataKey="New Stock" 
              stroke="#6c757d" 
              fillOpacity={1} 
              fill="url(#colorInflux)" 
              strokeWidth={2}
              strokeDasharray="4 4" 
              animationDuration={1200}
            />

            <Area 
              type="monotone" 
              dataKey="Checkouts" 
              stroke="#0a2455" 
              fillOpacity={1} 
              fill="url(#colorDemand)" 
              strokeWidth={2.5}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}