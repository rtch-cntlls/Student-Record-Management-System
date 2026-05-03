'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Cards() {
  const supabase = createBrowserSupabaseClient ();

  const [stats, setStats] = useState({
    totalItems: 0,
    totalCategories: 0,
    totalValue: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data, error } = await supabase
          .from('inventory')
          .select('quantity, price, category');

        if (error) throw error;

        if (data) {
          const uniqueCategories = new Set(data.map(item => item.category));

          const totalItems = data.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
          const totalValue = data.reduce((sum, item) => {
            const qty = Number(item.quantity) || 0;
            const price = Number(item.price) || 0;
            return sum + (qty * price);
          }, 0);

          setStats({
            totalItems,
            totalCategories: uniqueCategories.size,
            totalValue: totalValue,
          });
        }
      } catch (err) {
        console.error("Failed to fetch inventory stats:", err.message);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: "Total Items", value: stats.totalItems.toLocaleString(), icon: 'bi bi-box-seam' },
    { label: "Categories", value: stats.totalCategories, icon: 'bi bi-collection' },
    { label: "Total Value", value: `₱${(stats.totalValue / 1000).toFixed(1)}k`, icon: 'bi bi-wallet' }
  ];

  return (
    <div className="row g-3">
      {statCards.map((stat, index) => (
        <div className="col-md-4" key={index}>
          <div className="card shadow-sm p-3 border-0 rounded">
            <div className="card-body">
              <p className="card-title m-0 text-muted small fw-bold text-uppercase">
                <i className={`${stat.icon} me-2 text-success`}></i>{stat.label}
              </p>
              <h5 className="card-text m-0 fw-bold">{stat.value}</h5>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}