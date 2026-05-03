'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient  } from "@/utils/supabaseClient";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Form137LineChart() {
  const supabase = createBrowserSupabaseClient ();
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrendData = async () => {
      try {
        setLoading(true);

        const allMonths = [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];

        const monthlyCounts = {
          "Jan": 0, "Feb": 0, "Mar": 0, "Apr": 0, "May": 0, "Jun": 0,
          "Jul": 0, "Aug": 0, "Sep": 0, "Oct": 0, "Nov": 0, "Dec": 0
        };

        const { data, error } = await supabase
          .from('student_records')
          .select('created_at')
          .eq('status', 'Released')
          .order('created_at', { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          data.forEach(record => {
            const date = new Date(record.created_at);
            const monthName = allMonths[date.getMonth()];
            monthlyCounts[monthName] += 1;
          });
        }

        setChartData({
          labels: allMonths,
          datasets: [
            {
              fill: true,
              label: 'Forms Released',
              data: allMonths.map(m => monthlyCounts[m]),
              borderColor: '#3da9fc',
              backgroundColor: '#d8eefe',
              tension: 0.4,
              pointRadius: 4,
              pointBackgroundColor: '#fffffe',
            },
          ],
        });
      } catch (err) {
        console.error("Error fetching trend:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendData();
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        suggestedMax: 5,
        ticks: { stepSize: 1 },
        grid: { color: '#3da9fc' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  return (
    <div className="card shadow-sm border-0 rounded bg-white">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <p className="fw-bold text-muted mb-0 text-uppercase" style={{ letterSpacing: '1px' }}>
            Release Trend
          </p>
          <span className="badge bg-light text-primary border border-primary-subtle">Full Year</span>
        </div>
        
        <div className="p-4">
          <div style={{ height: '242px', width: '100%' }}>
            {loading ? (
              <div className="h-100 d-flex align-items-center justify-content-center">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : (
              <Line data={chartData} options={options} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}