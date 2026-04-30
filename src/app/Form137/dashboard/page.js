'use client'

import Sidebar from "../../../components/formSidebar"  
import Header from "../../../components/header"  
import Cards from "./cards"
import Stats from "./stats"
import Released from "./released"
import Added from "./added"
import SY from "./school_year"

export default function Dashboard() {
  return (
    <div className="d-flex">
      <div className="flex-shrink-0">
        <Sidebar />
      </div>
      <div className="flex-grow-1 bg-light min-vh-100">
        <Header />
        <main className="p-4">
          <div className="row">
            <div className="col-md-3">
              <Cards />
            </div>
            <div className="col-md-9">
              <Stats />
            </div>
          </div>
          <div className="row mt-4">
            <div className="col-md-8">
              <Added />
            </div>
            <div className="col-md-4">
              <Released />
            </div>
          </div>
          <div className="row mt-4">
            <div className="col-md-12">
              <SY />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

