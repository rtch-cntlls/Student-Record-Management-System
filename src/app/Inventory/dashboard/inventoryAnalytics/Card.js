'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Cards() {
  const supabase = createBrowserSupabaseClient();

  const [stats, setStats] = useState({
    totalItems: 0,
    totalCategories: 0,
    totalValue: 0,
    itemGrowth: 0,
    categoryGrowth: 0,
    valueGrowth: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data, error } = await supabase
          .from('inventory')
          .select('quantity, price, category, created_at');

        if (error) throw error;

        if (data) {
          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          
          const lastMonthDate = new Date();
          lastMonthDate.setMonth(now.getMonth() - 1);
          const prevMonth = lastMonthDate.getMonth();
          const prevMonthYear = lastMonthDate.getFullYear();

          let currentMonthValue = 0, prevMonthValue = 0;
          let currentMonthItems = 0, prevMonthItems = 0;
          
          const categoriesByMonth = new Set();
          const categoriesBeforeCurrent = new Set();

          data.forEach(item => {
            const qty = Number(item.quantity) || 0;
            const price = Number(item.price) || 0;
            const itemTotal = qty * price;
            const itemDate = new Date(item.created_at);

            const isCurrentMonth = itemDate.getMonth() === currentMonth && itemDate.getFullYear() === currentYear;
            const isPrevMonth = itemDate.getMonth() === prevMonth && itemDate.getFullYear() === prevMonthYear;
            const isBeforeCurrent = itemDate < new Date(currentYear, currentMonth, 1);

            if (isCurrentMonth) {
              currentMonthValue += itemTotal;
              currentMonthItems += qty;
              categoriesByMonth.add(item.category);
            } else if (isPrevMonth) {
              prevMonthValue += itemTotal;
              prevMonthItems += qty;
            }

            if (isBeforeCurrent) {
              categoriesBeforeCurrent.add(item.category);
            }
          });

          const calcGrowth = (current, prev) => {
            if (prev === 0) return current > 0 ? 100 : 0;
            return ((current - prev) / prev) * 100;
          };

          const totalCategories = new Set(data.map(i => i.category)).size;
          const categoryGrowth = calcGrowth(totalCategories, categoriesBeforeCurrent.size);

          setStats({
            totalItems: data.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0),
            totalCategories,
            totalValue: data.reduce((sum, i) => sum + (Number(i.quantity) * Number(i.price) || 0), 0),
            itemGrowth: Number(calcGrowth(currentMonthItems, prevMonthItems).toFixed(1)),
            categoryGrowth: Number(categoryGrowth.toFixed(1)),
            valueGrowth: Number(calcGrowth(currentMonthValue, prevMonthValue).toFixed(1))
          });
        }
      } catch (err) {
        console.error("Failed to fetch inventory stats:", err.message);
      }
    };

    fetchStats();
  }, []);

  const formatCurrencyValue = (value) => {
    if (value >= 1_000_000_000) {
      return `₱${(value / 1_000_000_000).toFixed(1)}B`;
    }
    if (value >= 1_000_000) {
      return `₱${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `₱${(value / 1000).toFixed(1)}K`;
    }
    return `₱${value.toFixed(2)}`;
  };

  const statCards = [
    { 
      label: "Total Items", 
      value: stats.totalItems.toLocaleString(), 
      icon: 'bi bi-box-seam',
      growth: stats.itemGrowth 
    },
    { 
      label: "Categories", 
      value: stats.totalCategories, 
      icon: 'bi bi-collection',
      growth: stats.categoryGrowth 
    },
    { 
      label: "Total Value", 
      value: formatCurrencyValue(stats.totalValue), 
      icon: 'bi bi-wallet',
      growth: stats.valueGrowth 
    }
  ];

  return (
    <div className="row g-3">
      {statCards.map((stat, index) => (
        <div className="col-md-4" key={index}>
          <div className="card p-3 border-0 rounded bg-light">
            <div className="card-body p-2">
              <p className="card-title m-0 text-muted small fw-bold text-uppercase">
                <i className={`${stat.icon} me-2 text-dark`}></i>{stat.label}
              </p>
              
              <div className="d-flex align-items-baseline mt-2">
                <h4 className="card-text m-0 fw-bold">{stat.value}</h4>
              </div>
              
              <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                <span className={`ms-2 small fw-bold ${stat.growth >= 0 ? 'text-success' : 'text-danger'}`}>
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