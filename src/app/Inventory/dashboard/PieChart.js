'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 border rounded shadow-sm small">
        <p className="m-0 fw-bold">{`${payload[0].name}: ${payload[0].value}`}</p>
      </div>
    );
  }
  return null;
};

export default function StatusDoughnutChart() {
  const supabase = createBrowserSupabaseClient();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = {
    'Available': '#004643',
    'In Use': '#0a2455',
    'Maintenance': '#dc3545',
    'Default': '#6c757d'
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await supabase.from('inventory').select('status');
        if (error) throw error;

        if (data) {
          const grouped = data.reduce((acc, item) => {
            const status = item.status || 'Unknown';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
          }, {});

          const formattedData = Object.entries(grouped).map(([name, value]) => ({
            name,
            value
          }));

          setChartData(formattedData);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="w-100 py-2 shadow-sm rounded bg-white" aria-hidden="true">
        <div className="px-3 pt-2 mb-2">
          <span className="placeholder col-5 rounded bg-secondary opacity-25"></span>
        </div>
        
        <div className="d-flex flex-column align-items-center justify-content-center placeholder-glow" style={{ height: 180 }}>
          <div 
            className="placeholder rounded-circle bg-secondary opacity-10" 
            style={{ width: '100px', height: '100px' }}>
            </div>

          <div className="mt-3 d-flex gap-2 justify-content-center w-100 px-3">
            <span className="placeholder col-2 bg-light"></span>
            <span className="placeholder col-2 bg-light"></span>
            <span className="placeholder col-2 bg-light"></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-100 py-2 shadow-sm rounded bg-white">
      <h6 className="px-3 pt-2 text-muted small fw-bold">Inventory Availability</h6>
      <div style={{ width: '100%', height: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="90%"
              paddingAngle={5}
              dataKey="value"
              cornerRadius={4}
              animationBegin={0}
              animationDuration={1200}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.name] || COLORS['Default']} 
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              iconType="circle"
              formatter={(value) => (
                <span className="small text-muted ml-1">
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}