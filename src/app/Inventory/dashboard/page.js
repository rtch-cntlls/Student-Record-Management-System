'use client'

import Sidebar from "../../../components/sidebar"  
import Header from "../../../components/header"  
import Cards from "./Card"
import Recent from "./Recent"

export default function Dashboard() {
  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        <div className="row m-3">
            <div className="col-md-6">
                <div className="mb-4">
                  <Cards/>
                </div>
            </div>
            <div className="col-md-6">
                <Recent/>
            </div>
            <div className="col-md-12">
             
              </div>
        </div>
      </div>
    </div>
  );
}

