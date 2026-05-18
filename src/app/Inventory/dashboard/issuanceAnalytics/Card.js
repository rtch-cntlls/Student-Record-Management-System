'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function IssuanceCards() {
  const supabase = createBrowserSupabaseClient();

  const [stats, setStats] = useState({
    totalOutOnLoan: 0,
    overdueCount: 0,
    totalReturned: 0,
    loanGrowth: 0,
    overdueGrowth: 0,
    returnedGrowth: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIssuanceStats = async () => {
      try {
        setLoading(true);
        
        // Fetch items including created_at to filter and compute monthly trends
        const { data, error } = await supabase
          .from('issuance') 
          .select('id, due_date, return_date, condition_on_return, created_at');

        if (error) throw error;

        if (data && data.length > 0) {
          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          
          const lastMonthDate = new Date();
          lastMonthDate.setMonth(now.getMonth() - 1);
          const prevMonth = lastMonthDate.getMonth();
          const prevMonthYear = lastMonthDate.getFullYear();

          // Current Month tallies
          let activeLoans = 0;
          let overdueLoans = 0;
          let totalReturnedLogs = 0;

          // Previous Month tallies (for growth calculation)
          let prevActiveLoans = 0;
          let prevOverdueLoans = 0;
          let prevReturnedLogs = 0;

          data.forEach(record => {
            const itemDate = new Date(record.created_at);
            const isPrevMonth = itemDate.getMonth() === prevMonth && itemDate.getFullYear() === prevMonthYear;
            
            const isReturned = !!record.return_date || record.condition_on_return !== null;
            
            // --- Current Active & Overdue calculations ---
            if (!isReturned) {
              activeLoans++;
              if (record.due_date && new Date(record.due_date) < now) {
                overdueLoans++;
              }
            }

            // --- Historical Returns calculations ---
            if (isReturned) {
              totalReturnedLogs++;
            }

            // --- Track past values strictly initiated during previous month context ---
            if (isPrevMonth) {
              if (!isReturned) {
                prevActiveLoans++;
                if (record.due_date && new Date(record.due_date) < now) {
                  prevOverdueLoans++;
                }
              }
              if (isReturned) {
                prevReturnedLogs++;
              }
            }
          });

          const calcGrowth = (current, prev) => {
            if (prev === 0) return current > 0 ? 100 : 0;
            return ((current - prev) / prev) * 100;
          };

          setStats({
            totalOutOnLoan: activeLoans,
            overdueCount: overdueLoans,
            totalReturned: totalReturnedLogs,
            loanGrowth: calcGrowth(activeLoans, prevActiveLoans).toFixed(1),
            overdueGrowth: calcGrowth(overdueLoans, prevOverdueLoans).toFixed(1),
            returnedGrowth: calcGrowth(totalReturnedLogs, prevReturnedLogs).toFixed(1)
          });
        }
      } catch (err) {
        console.error("Failed to fetch issuance analytics:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIssuanceStats();
  }, []);

  const cardConfig = [
    {
      label: "Active Issuances",
      value: loading ? "..." : stats.totalOutOnLoan.toLocaleString(),
      icon: "bi bi-box-arrow-up",
      badgeClass: "bg-primary-subtle text-primary",
      growth: stats.loanGrowth
    },
    {
      label: "Overdue Items",
      value: loading ? "..." : stats.overdueCount,
      icon: "bi bi-exclamation-octagon",
      badgeClass: stats.overdueCount > 0 ? "bg-danger-subtle text-danger fw-bold" : "bg-light text-muted",
      growth: stats.overdueGrowth
    },
    {
      label: "Total Returned Items",
      value: loading ? "..." : stats.totalReturned.toLocaleString(),
      icon: "bi bi-arrow-counterclockwise",
      badgeClass: "bg-success-subtle text-success",
      growth: stats.returnedGrowth
    }
  ];

  return (
    <div className="row g-3 mb-3">
      {cardConfig.map((card, index) => {
        const growthValue = parseFloat(card.growth || 0);
        const isPositive = growthValue >= 0;

        return (
          <div className="col-md-4" key={index}>
            <div className="card p-3 border-0 rounded bg-light">
              <div className="card-body p-2">
                <div>
                  <p className="card-title m-0 text-muted small fw-bold text-uppercase">
                    <i className={`${card.icon} me-2 text-dark`}></i>{card.label}
                  </p>
                  <div className="d-flex align-items-baseline mt-2">
                    <h4 className="card-text m-0 fw-bold">  {card.value}</h4>
                  </div>
                </div>
                
                <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                  <span className={`ms-2 small fw-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
                    <i className={`me-1 bi bi-caret-${isPositive ? 'up-fill' : 'down-fill'} me-0.5`}></i>
                    {Math.abs(growthValue).toFixed(1)}%
                  </span>
                  <span className="ms-1"> vs. last month</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}