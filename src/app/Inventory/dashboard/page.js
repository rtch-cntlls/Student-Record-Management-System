'use client';

import Sidebar from "../../../components/sidebar";  
import Header from "../../../components/header";  

import Cards from "./inventoryAnalytics/Card";
import IssuanceCards from "./issuanceAnalytics/Card"; 

import Chart from "./inventoryAnalytics/CategoryChart";
import CombinedInventoryTrends from "./inventoryAnalytics/CombinedInventoryTrends";
import RecentIssuance from "./issuanceAnalytics/RecentIssuance"; 

import Recent from "./inventoryAnalytics/Recent";
import StatusDoughnutChart from "./inventoryAnalytics/StatusDoughnutChart";
import DepartmentChart from "./issuanceAnalytics/DepartmentChart"; 

export default function Dashboard() {
  return (
    <div className="d-flex vh-100 overflow-hidden bg-light">
      <Sidebar />

      <div className="flex-grow-1 d-flex flex-column overflow-auto">
        <Header />

        <main className="container-fluid p-4">
          <div className="row g-4">

            <div className="col-lg-8">

              <div className="mb-4">
                <section className="mb-3">
                  <Cards />
                </section>
                <div className="w-100">
                  <Chart />
                </div>
              </div>

              <div>
                <div className="w-100 mb-3">
                  <CombinedInventoryTrends />
                </div>
                <section className="mb-3">
                  <IssuanceCards />
                </section>
                <div className="mt-3">
                  <RecentIssuance />
                </div>
              </div>

            </div>

            <div className="col-lg-4">

              <div className="d-flex flex-column gap-4">
                <Recent />
                <StatusDoughnutChart />
                <DepartmentChart />
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}