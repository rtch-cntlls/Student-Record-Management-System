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
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        <div className="row m-3">
            <div className="col-md-7">
                <div className="mb-2">
                  <Cards/>
                </div>
                <div className="mb-3">
                  <Chart/>
                </div>
                <div>
                  <AreaChart/>
                </div>
            </div>
            <div className="col-md-5">
                <div className="mb-3">
                  <Recent/>
                </div>
                <div>
                  <PieChart/>
                </div>
            </div>
            <div className="col-md-12">
            
            </div>
        </div>
      </div>
    </div>
  );
}

