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

const COLORS = ["#eb3b5a", "#a5b1c2", "#778ca3"];

export default function MaintenanceChart() {
  const supabase = createBrowserSupabaseClient();
  const [chartData, setChartData] = useState([]);
  const [totalQuantity, setTotalQuantity] = useState(0);
  const [maintenanceCount, setMaintenanceCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaintenanceMetrics = async () => {
      try {
        setLoading(true);

        const { count: activeMaintenanceCount, error: maintenanceError } = await supabase
          .from('maintenance')
          .select('*', { count: 'exact', head: true })
          .neq('status', 'Resolved')
          .neq('status', 'Disposed');

        if (maintenanceError) throw maintenanceError;

        const { count: disposedMaintenanceCount, error: disposedError } = await supabase
          .from('maintenance')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'Disposed');

        if (disposedError) throw disposedError;

        const { data: inventoryData, error: inventoryError } = await supabase
          .from('inventory')
          .select('quantity');

        if (inventoryError) throw inventoryError;

        const calculatedTotalQuantity = inventoryData
          ? inventoryData.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
          : 0;

        const underMaintenance = activeMaintenanceCount || 0;
        const disposed = disposedMaintenanceCount || 0;

        const operational = Math.max(0, calculatedTotalQuantity - underMaintenance - disposed);

        setTotalQuantity(calculatedTotalQuantity);
        setMaintenanceCount(underMaintenance);

        setChartData([
          { name: "Under Maintenance", value: underMaintenance },
          { name: "Disposed", value: disposed },
          { name: "Operational / Available", value: operational }
        ]);

      } catch (err) {
        console.error("Failed to compile maintenance metrics:", err.message);
      } finally {
        loading && setLoading(false);
      }
    };

    fetchMaintenanceMetrics();
  }, []);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = totalQuantity > 0 ? ((data.value / totalQuantity) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-2 border-0 shadow-sm rounded-3 text-start small">
          <p className="mb-1 fw-bold text-custom text-uppercase small" style={{ fontSize: '10px' }}>{data.name}</p>
          <p className="mb-0 text-muted fw-medium">
            <span className="fw-bold text-dark">{data.value.toLocaleString()}</span> units ({percentage}%)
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
            className="placeholder rounded-top bg-secondary opacity-10" 
            style={{ width: '140px', height: '70px', borderTopLeftRadius: '70px', borderTopRightRadius: '70px' }}>
          </div>
          <div className="mt-4 d-flex gap-3 justify-content-center w-100 px-3">
            <span className="placeholder col-3 bg-light rounded" style={{ height: '10px' }}></span>
            <span className="placeholder col-3 bg-light rounded" style={{ height: '10px' }}></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm rounded bg-white p-3 h-100 d-flex flex-column justify-content-between" style={{ minHeight: '320px' }}>
      <div>
        <h6 className="fw-bold mb-1 text-custom">Item Maintenance</h6>
        <p className="text-muted small mb-3">Asset health status against total inventory item count</p>
      </div>

      {totalQuantity === 0 ? (
        <div className="text-center py-5 text-muted small flex-grow-1 d-flex align-items-center justify-content-center">
          No inventory stock items found to calculate maintenance logs.
        </div>
      ) : (
        <>
          <div className="position-relative mx-auto mt-2" style={{ width: '100%', height: 110 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="100%" 
                  startAngle={180} 
                  endAngle={0}    
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="position-absolute start-50 translate-middle-x text-center pointer-events-none" style={{ bottom: '0px' }}>
              <h4 className="fw-bold mb-0 text-custom">
                {maintenanceCount}
                <span className="text-muted fs-6 fw-normal"> / {totalQuantity.toLocaleString()}</span>
              </h4>
              <small className="text-muted text-uppercase fw-semibold" style={{ fontSize: '9px', letterSpacing: '0.5px' }}>Units in Repair</small>
            </div>
          </div>

          <div className="mt-4 overflow-auto max-vh-15">
            <div className="row g-2 px-1">
              {chartData.map((item, index) => {
                const percentage = totalQuantity > 0 ? ((item.value / totalQuantity) * 100).toFixed(0) : 0;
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