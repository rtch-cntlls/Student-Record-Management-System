'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Cards() {
  const supabase = createBrowserSupabaseClient();

  const [stats, setStats] = useState({
    totalSuppliers: 0,
    totalMaintenance: 0,
    totalDisposed: 0,
    supplierGrowth: 0,
    maintenanceGrowth: 0,
    disposedGrowth: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOperationalStats = async () => {
      try {
        setLoading(true);

        // Fetch data concurrently from the required tables
        const [
          { data: suppliersData, error: suppliersError },
          { data: maintenanceData, error: maintenanceError },
          { data: disposalData, error: disposalError }
        ] = await Promise.all([
          supabase.from('suppliers').select('id, created_at'),
          supabase.from('maintenance').select('id, scheduled_date'),
          supabase.from('disposal_log').select('id, authorized_date')
        ]);

        if (suppliersError) throw suppliersError;
        if (maintenanceError) throw maintenanceError;
        if (disposalError) throw disposalError;

        // Date boundaries setup for MoM calculation
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const lastMonthDate = new Date();
        lastMonthDate.setMonth(now.getMonth() - 1);
        const prevMonth = lastMonthDate.getMonth();
        const prevMonthYear = lastMonthDate.getFullYear();

        const calcGrowth = (current, prev) => {
          if (prev === 0) return current > 0 ? 100 : 0;
          return ((current - prev) / prev) * 100;
        };

        // --- Process Suppliers Data ---
        let currentSuppliers = 0, prevSuppliers = 0;
        if (suppliersData) {
          suppliersData.forEach(s => {
            const date = new Date(s.created_at);
            if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) currentSuppliers++;
            else if (date.getMonth() === prevMonth && date.getFullYear() === prevMonthYear) prevSuppliers++;
          });
        }

        // --- Process Maintenance Data ---
        let currentMaintenance = 0, prevMaintenance = 0;
        if (maintenanceData) {
          maintenanceData.forEach(m => {
            const date = new Date(m.scheduled_date);
            if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) currentMaintenance++;
            else if (date.getMonth() === prevMonth && date.getFullYear() === prevMonthYear) prevMaintenance++;
          });
        }

        // --- Process Disposal Data ---
        let currentDisposed = 0, prevDisposed = 0;
        if (disposalData) {
          disposalData.forEach(d => {
            const date = new Date(d.authorized_date);
            if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) currentDisposed++;
            else if (date.getMonth() === prevMonth && date.getFullYear() === prevMonthYear) prevDisposed++;
          });
        }

        setStats({
          totalSuppliers: suppliersData?.length || 0,
          totalMaintenance: maintenanceData?.length || 0,
          totalDisposed: disposalData?.length || 0,
          supplierGrowth: Number(calcGrowth(currentSuppliers, prevSuppliers).toFixed(1)),
          maintenanceGrowth: Number(calcGrowth(currentMaintenance, prevMaintenance).toFixed(1)),
          disposedGrowth: Number(calcGrowth(currentDisposed, prevDisposed).toFixed(1))
        });

      } catch (err) {
        console.error("Failed to fetch operational stats:", err?.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOperationalStats();
  }, []);

  const statCards = [
    { 
      label: "Active Suppliers", 
      value: stats.totalSuppliers, 
      icon: 'bi bi-truck', 
      growth: stats.supplierGrowth 
    },
    { 
      label: "Under Maintenance", 
      value: stats.totalMaintenance, 
      icon: 'bi bi-wrench-adjustable', 
      growth: stats.maintenanceGrowth 
    },
    { 
      label: "Disposed Items", 
      value: stats.totalDisposed, 
      icon: 'bi bi-trash3', 
      growth: stats.disposedGrowth 
    }
  ];

  return (
    <div className="row g-3">
      {statCards.map((stat, index) => (
        <div className="col-md-4 col-sm-6 col-12" key={index}>
          <div className="card p-3 border-0 rounded bg-light">
            <div className="card-body p-2">
              <p className="card-title m-0 text-muted small fw-bold text-uppercase">
                <i className={`${stat.icon} me-2 text-dark`}></i>{stat.label}
              </p>
              
              <div className="d-flex align-items-baseline mt-2">
                <h4 className="card-text m-0 fw-bold">{stat.value.toLocaleString()}</h4>
              </div>
              
              <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                <span className={`small fw-bold ${stat.growth >= 0 ? 'text-success' : 'text-danger'}`}>
                  <i className={`me-1 bi bi-caret-${stat.growth >= 0 ? 'up-fill' : 'down-fill'}`}></i>
                  {Math.abs(stat.growth)}%
                </span>
                <span className="ms-1"> vs. last month</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}