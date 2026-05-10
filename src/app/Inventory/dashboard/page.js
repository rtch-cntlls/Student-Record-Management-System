'use client'

import Sidebar from "../../../components/sidebar"  
import Header from "../../../components/header"  
import Cards from "./Card"
import Recent from "./Recent"
import Chart from "./CategoryChart"
import AreaChart from "./AreaChart"
import PieChart from "./PieChart"

export default function Dashboard() {
  return (
    <div className="d-flex vh-100 overflow-hidden">
      <Sidebar />
      <div className="flex-grow-1 bg-light d-flex flex-column overflow-auto">
        <Header />

        <main className="container-fluid p-3">
          <div className="row g-3">

            <div className="col-lg-8">
              <section className="mb-1">
                <Cards />
              </section>
              
              <div className="row">
                <div className="col-12 mb-3">
                  <Chart />
                </div>
                <div className="col-12">
                  <AreaChart />
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="d-flex flex-column gap-3">
                <Recent />
                <PieChart />
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}