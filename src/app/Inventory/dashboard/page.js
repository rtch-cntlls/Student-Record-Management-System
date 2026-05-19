'use client';

import Sidebar from "../../../components/sidebar";  
import Header from "../../../components/header";  

import Cards from "./inventoryAnalytics/Card";
import CombinedCards from "./inventoryAnalytics/CombinedCards";
import IssuanceCards from "./issuanceAnalytics/Card"; 

import CategoryChart from "./inventoryAnalytics/CategoryChart";
import CombinedInventoryTrends from "./inventoryAnalytics/CombinedInventoryTrends";
import RecentIssuance from "./issuanceAnalytics/RecentIssuance"; 

import Recent from "./inventoryAnalytics/Recent";
import StatusDoughnutChart from "./inventoryAnalytics/StatusDoughnutChart";
import DepartmentChart from "./issuanceAnalytics/DepartmentChart"; 
import MaintenanceChart from "./maintenanceAnalytics/MaintenanceChart"; 

import SupplierExpenseChart from "./supplierAnalytics/SupplierExpenseChart";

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
                <section className="">
                  <Cards />
                </section>
                <div className="">
                  <IssuanceCards />
                </div>
                <div className="mb-2">
                  <CombinedCards />
                </div>
                <div className="w-100">
                  <RecentIssuance />
                </div>
              </div>

              <div>
                <div className="w-100 mb-3 mt-3">
                  <CombinedInventoryTrends />
                </div>
                <div className="mt-3">
                  <CategoryChart />
                </div>
                <div className="mt-3">
                  <SupplierExpenseChart />
                </div>
              </div>

            </div>

            <div className="col-lg-4">

              <div className="d-flex flex-column gap-4">
                <Recent />
                <MaintenanceChart />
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