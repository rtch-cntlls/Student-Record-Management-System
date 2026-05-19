'use client';

import { useEffect, useState, useMemo } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function SupplierExpenseChart() {
  const supabase = createBrowserSupabaseClient();
  const [procurementLogs, setProcurementLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProcurementData() {
      try {
        const { data, error } = await supabase
          .from("procurement_logs")
          .select(`
            id, 
            total_cost, 
            suppliers ( name )
          `);
        
        if (error) throw error;
        setProcurementLogs(data || []);
      } catch (err) {
        console.error("Error fetching chart metrics:", err?.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProcurementData();
  }, []);

  const chartData = useMemo(() => {
    const spendingMap = {};

    procurementLogs.forEach(log => {
      const supplierName = log.suppliers?.name || "Unknown Corporate Vendor";
      const cost = parseFloat(log.total_cost || 0);
      spendingMap[supplierName] = (spendingMap[supplierName] || 0) + cost;
    });

    const sortedSuppliers = Object.entries(spendingMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      labels: sortedSuppliers.map(item => item[0]),
      datasets: [
        {
          label: "Total Expenses (₱)",
          data: sortedSuppliers.map(item => item[1]),
          backgroundColor: "#0a2455", 
          borderColor: "#0a2455",
          borderWidth: 1,
          borderRadius: 6,
          barThickness: 20,
        }
      ]
    };
  }, [procurementLogs]);

  const formatCurrencyCompact = (value) => {
    if (value === 0) return "₱0";
    const absValue = Math.abs(value);
    let formatted = value;
    let suffix = "";

    if (absValue >= 1.0e9) {
      formatted = value / 1.0e9;
      suffix = "B";
    } else if (absValue >= 1.0e6) {
      formatted = value / 1.0e6;
      suffix = "M";
    } else if (absValue >= 1.0e3) {
      formatted = value / 1.0e3;
      suffix = "K";
    } else {
      return "₱" + value.toLocaleString();
    }

    const formatter = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0
    });

    return `₱${formatter.format(formatted)}${suffix}`;
  };

  const chartOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` Total: ₱${context.raw.toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { 
          callback: (value) => formatCurrencyCompact(value), 
          font: { size: 11 } 
        }
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: '500' } }
      }
    }
  };

  const hasChartData = chartData.labels.length > 0;

  return (
    <div className="card border-0 rounded shadow-sm bg-white p-4" style={{ minHeight: "360px" }}>
      <div className="mb-3">
        <h6 className="fw-bold text-dark m-0">Top Suppliers by Spending</h6>
        <p className="text-muted small m-0">Aggregated corporate expenses across elite procurement metrics.</p>
      </div>

      <div className="flex-grow-1 position-relative" style={{ height: "260px" }}>
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center h-100 py-5">
            <div className="spinner-border spinner-border-sm text-secondary mb-2" role="status"></div>
            <span className="text-muted small">Loading metrics...</span>
          </div>
        ) : !hasChartData ? (
          <div className="d-flex align-items-center justify-content-center h-100 text-muted small">
            No metrics to plot. Please add transactions first.
          </div>
        ) : (
          <Bar data={chartData} options={chartOptions} />
        )}
      </div>
    </div>
  );
}