'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import AddSupplierModal from "./AddSupplier";

export default function SuppliersPage() {
  const supabase = createBrowserSupabaseClient();

  const [activeTab, setActiveTab] = useState("directory"); 
  const [suppliers, setSuppliers] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSupplierModal, setShowSupplierModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeTab === "directory") {
        const { data, error } = await supabase
          .from("suppliers")
          .select("*")
          .order("name", { ascending: true });
        if (error) throw error;
        setSuppliers(data || []);
        if (data && data.length > 0 && !selectedSupplier) {
          setSelectedSupplier(data[0]);
        }
      } else { 
        const { data, error } = await supabase
          .from("procurement_logs")
          .select(`
            id, 
            reference_number, 
            total_cost, 
            procurement_date,
            suppliers ( name )
          `)
          .order("procurement_date", { ascending: false });
        if (error) throw error;
        setProcurements(data || []);
      }
    } catch (err) {
      console.error("Error fetching supplier module data:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSupplier = async (supplierData) => {
    try {
      const { data, error } = await supabase
        .from("suppliers")
        .insert([supplierData])
        .select();
      
      if (error) throw error;
      setSuppliers([...suppliers, data[0]]);
      setShowSupplierModal(false);
    } catch (err) {
      console.error("Error saving supplier:", err.message);
    }
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      <Sidebar />
      
      <div className="flex-grow-1 d-flex flex-column">
        <Header />
        
        <main className="p-4 container-fluid flex-grow-1" style={{ maxWidth: "1400px" }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="fw-bold mb-1 text-dark">
                <i className="bi bi-truck me-2 text-purple"></i>
                Suppliers & Procurement
              </h5>
              <p className="text-muted small mb-0">Manage vendor relationships and track incoming dynamic school assets.</p>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 ${activeTab === 'directory' ? 'text-custom border-bottom border-2 bg-secondary-subtle rounded-top-1' : 'text-muted'}`}
                style={{ color: activeTab === 'directory' ? '#0a2455' : undefined, fontSize: '12px' }}
                onClick={() => { setActiveTab("directory"); }} >
                <i className="bi bi-journal-bookmark me-2"></i>Suppliers Directory
              </button>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 ${activeTab === 'procurement' ? 'text-custom border-bottom border-2 bg-secondary-subtle rounded-top-1' : 'text-muted'}`}
                style={{ color: activeTab === 'procurement' ? '#0a2455' : undefined, fontSize: '12px' }}
                onClick={() => { setActiveTab("procurement"); }} >
                <i className="bi bi-box-seam me-2"></i>Procurement Logs
              </button>
            </div>
            <div>
              <button 
                className="btn bg-purple btn-sm shadow-sm text-white" style={{fontSize: '12px'}}
                onClick={() => setShowSupplierModal(true)} >
               <i className="bi bi-plus-circle me-2"></i> Add Supplier
              </button>
            </div>
          </div>

          {loading ? (
            <div className="d-flex flex-column align-items-center justify-content-center py-5 my-5">
              <div className="spinner-border spinner-border-sm text-secondary mb-2" role="status"></div>
              <span className="text-muted small">Loading records...</span>
            </div>
          ) : activeTab === "directory" ? (

            <div className="row g-4">
            <div className="col-md-5 col-lg-4">
              <div className="d-flex flex-column gap-2 overflow-y-auto" style={{ maxHeight: "500px" }}>
                {suppliers.length === 0 ? (
                  <div className="text-center py-4 text-muted small bg-white rounded border p-3">No suppliers configured.</div>
                ) : (
                  suppliers.map((supplier) => (
                    <div 
                      key={supplier.id}
                      onClick={() => setSelectedSupplier(supplier)}
                      className={`card border-0 p-3 rounded cursor-pointer transition-all position-relative overflow-hidden ${
                        selectedSupplier?.id === supplier.id 
                          ? 'bg-secondary-subtle text-custom shadow-sm border border-secondary-subtle' 
                          : 'bg-white border border-light shadow-sm'
                      }`}
                      style={{ 
                        cursor: 'pointer',
                        backgroundImage: selectedSupplier?.id === supplier.id
                          ? `linear-gradient(90deg, rgba(240, 242, 245, 1) 50%, rgba(240, 242, 245, 0.15) 100%), url("/images/supplier-bg.jpg")`
                          : `linear-gradient(90deg, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 0.2) 100%), url("/images/supplier-bg.jpg")`,
                        backgroundSize: 'contain',
                        backgroundPosition: 'right center'
                      }}  >
                    <div className="d-flex justify-content-between align-items-start position-relative" style={{ zIndex: 2 }}>
                      <div>
                        <h6 className="m-0 fw-bold" style={{ fontSize: '0.85rem' }}>{supplier.name}</h6>
                        <small className={`d-flex align-items-center mt-2 ${selectedSupplier?.id === supplier.id ? 'text-custom opacity-75' : 'text-muted'}`} style={{ fontSize: '0.75rem' }}>
                          <i className="bi bi-person me-1.5 opacity-75"></i>{supplier.contact_person || 'No Contact Listed'}
                        </small>
                      </div>
                      <span className={`badge ${selectedSupplier?.id === supplier.id ? 'bg-primary text-white' : 'bg-purple text-white'} rounded-2 px-2 py-1 fw-medium`} style={{ fontSize: '0.65rem' }}>
                        {supplier.category}
                      </span>
                    </div>
                  </div>
                  ))
                )}
              </div>
            </div>

            <div className="col-md-7 col-lg-8">
              {selectedSupplier ? (
                <div className="card border-0 rounded shadow-sm bg-white p-4 h-100">

                  <div 
                    className="d-flex justify-content-between align-items-center border-bottom border-light pb-4 mb-4 position-relative overflow-hidden rounded p-3" 
                    style={{ 
                      zIndex: 2,
                      backgroundImage: `linear-gradient(90deg, rgba(255, 255, 255, 1) 30%, rgba(255, 255, 255, 0.2) 100%), url("/images/header-bg.jpg")`,
                      backgroundSize: 'cover',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right center',
                      margin: '-1.5rem -1.5rem 1.5rem -1.5rem'
                    }} >
                    <div className="position-relative ps-2" style={{ zIndex: 3 }}>
                      <span className="badge bg-purple text-white text-uppercase mb-2 px-2 py-1" style={{ fontSize: '0.6rem', letterSpacing: '0.5px' }}>
                        Supplier Profile
                      </span>
                      <h4 className="fw-bold text-dark m-0">
                        {selectedSupplier.name}
                      </h4>
                    </div>
                  </div>

                  <div className="position-relative" style={{ zIndex: 2 }}>
                    <h6 className="text-muted text-uppercase small fw-bold tracking-wide mb-3 d-flex align-items-center gap-2" style={{ fontSize: '0.7rem' }}>
                      <i className="bi bi-info-circle text-custom"></i> Contact Information
                    </h6>
                    
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <div className="bg-light-subtle border border-light-subtle rounded p-3 h-100">
                          <small className="text-muted d-block mb-1" style={{ fontSize: '0.65rem', fontWeight: 600 }}>
                            <i className="bi bi-person me-1"></i> Contact Person
                          </small>
                          <span className="fw-semibold text-dark d-block" style={{ fontSize: '0.85rem' }}>
                            {selectedSupplier.contact_person || '—'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="col-sm-6">
                        <div className="bg-light-subtle border border-light-subtle rounded p-3 h-100">
                          <small className="text-muted d-block mb-1" style={{ fontSize: '0.65rem', fontWeight: 600 }}>
                            <i className="bi bi-tags me-1"></i> Category Segment
                          </small>
                          <span className="fw-semibold text-dark d-block" style={{ fontSize: '0.85rem' }}>
                            {selectedSupplier.category}
                          </span>
                        </div>
                      </div>
                      
                      <div className="col-sm-6">
                        <div className="bg-light-subtle border border-light-subtle rounded p-3 h-100">
                          <small className="text-muted d-block mb-1" style={{ fontSize: '0.65rem', fontWeight: 600 }}>
                            <i className="bi bi-envelope me-1"></i> Email Address
                          </small>
                          <span className="fw-semibold text-dark d-block text-break" style={{ fontSize: '0.85rem' }}>
                            {selectedSupplier.email || '—'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="col-sm-6">
                        <div className="bg-light-subtle border border-light-subtle rounded p-3 h-100">
                          <small className="text-muted d-block mb-1" style={{ fontSize: '0.65rem', fontWeight: 600 }}>
                            <i className="bi bi-telephone me-1"></i> Phone Line
                          </small>
                          <span className="fw-semibold text-dark d-block" style={{ fontSize: '0.85rem' }}>
                            {selectedSupplier.phone || '—'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="col-12">
                        <div className="bg-light-subtle border border-light-subtle rounded p-3">
                          <small className="text-muted d-block mb-1" style={{ fontSize: '0.65rem', fontWeight: 600 }}>
                            <i className="bi bi-geo-alt me-1"></i> Office Address
                          </small>
                          <span className="fw-semibold text-dark d-block" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                            {selectedSupplier.address || 'No physical location registered.'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (

                <div className="d-flex flex-column align-items-center justify-content-center text-center p-5 text-muted bg-white rounded-4 border border-dashed shadow-sm h-100" style={{ minHeight: '400px' }}>
                  <i className="bi bi-arrow-left-circle fs-2 mb-3 opacity-50 text-custom"></i>
                  <p className="small fw-medium mb-0">Select a vendor from the list to preview details.</p>
                </div>
              )}
            </div>
          </div>

          ) : (

            <div className="row g-3">
              {procurements.length === 0 ? (
                <div className="col-12 text-center py-5 text-muted bg-white rounded border shadow-sm">
                  <i className="bi bi-box-seam fs-3 d-block mb-2 opacity-25"></i> No procurement history logs found.
                </div>
              ) : (
                procurements.map((log) => (
                  <div className="col-md-6 col-lg-4" key={log.id}>
                    <div className="card border-0 rounded shadow-sm bg-white p-3 h-100 d-flex flex-column transition-all border border-light hover-shadow">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="font-monospace text-secondary small bg-light px-2 py-1 rounded fw-bold" style={{ fontSize: '11px' }}>
                          {log.reference_number || `PROC-#00${log.id}`}
                        </span>
                        <span className="badge bg-purple px-2.5 py-1" style={{ fontSize: '11px', fontWeight: 600 }}>
                          Completed
                        </span>
                      </div>

                      <div className="mb-3">
                        <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '14px' }}>
                          Inventory Direct Deposit
                        </h6>
                        <p className="m-0 text-muted small d-flex align-items-center gap-1" style={{ fontSize: '12px' }}>
                          <i className="bi bi-building small"></i> {log.suppliers?.name || "Unknown Corporate Vendor"}
                        </p>
                      </div>

                      <div className="bg-light rounded p-3 text-center mt-auto border border-light-subtle">
                        <small className="text-muted d-block mb-1 text-uppercase fw-bold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                          Aggregated Transfer Valuation
                        </small>
                        <span className="fw-bold text-dark fs-5">
                          ₱{parseFloat(log.total_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div className="mt-3 pt-2 border-top border-light d-flex justify-content-between align-items-center text-muted" style={{ fontSize: '11px' }}>
                        <span>
                          <i className="bi bi-calendar3 me-1"></i>
                          {log.procurement_date 
                            ? new Date(log.procurement_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                            : 'No Intake Timestamp'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>

      <AddSupplierModal 
        isOpen={showSupplierModal} 
        onClose={() => setShowSupplierModal(false)} 
        onSave={handleAddSupplier} 
      />
    </div>
  );
}