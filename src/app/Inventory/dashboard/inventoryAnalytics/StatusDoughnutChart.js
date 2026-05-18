'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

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

  const totalItems = chartData.reduce((sum, entry) => sum + entry.value, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = totalItems > 0 ? ((data.value / totalItems) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-2 border-0 shadow-sm rounded-3 text-start small">
          <p className="mb-1 text-muted fw-bold text-uppercase" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
            {data.name} Status
          </p>
          <p className="mb-0 fw-bold text-custom">
            <i className="bi bi-info-circle me-2 text-secondary"></i>
            {data.value} Items ({percentage}%)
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
    <div className="w-100 p-3 shadow-sm rounded bg-white border-0 d-flex flex-column justify-content-between" style={{ minHeight: '265px' }}>

      <div>
        <h6 className="text-custom fw-bold mb-1">Inventory Availability</h6>
        <p className="text-muted small mb-0">Live deployment lifecycle state of physical warehouse stock</p>
      </div>

      {chartData.length === 0 ? (
        <div className="text-center py-5 text-muted small my-auto">
          No item allocation metrics recorded.
        </div>
      ) : (

        <div className="position-relative mt-2" style={{ width: '100%', height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="46%"
                innerRadius="62%"
                outerRadius="85%"
                paddingAngle={4}
                dataKey="value"
                cornerRadius={3}
                animationBegin={0}
                animationDuration={1000}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[entry.name] || COLORS['Default']} 
                    stroke="none"
                    style={{ transition: 'opacity 0.2s ease', cursor: 'pointer' }}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                align="center"
                iconType="circle"
                iconSize={7}
                wrapperStyle={{ bottom: 0, fontSize: '11px' }}
                formatter={(value) => (
                  <span className="text-muted fw-medium mx-1">
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="position-absolute start-50 translate-middle text-center pointer-events-none" style={{ top: '46%' }}>
            <h4 className="fw-bold mb-0 text-custom" style={{ letterSpacing: '-0.5px' }}>
              {totalItems.toLocaleString()}
            </h4>
            <span className="text-muted text-uppercase fw-bold block" style={{ fontSize: '8px', letterSpacing: '0.5px' }}>
              Total Units
            </span>
          </div>
        </div>
      )}
    </div>
  );
}