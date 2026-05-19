'use client'

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../../../components/sidebar";
import Header from "../../../../components/header";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function CreateIssuance() {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  
  const [loading, setLoading] = useState(false);
  const [availableItems, setAvailableItems] = useState([]);
  const [showNote, setShowNote] = useState(true);
  const [selectedItemMaxQty, setSelectedItemMaxQty] = useState(0); // Tracks current stock max limit
  
  const [formData, setFormData] = useState({
    inventory_id: "",
    borrower_name: "",
    department: "",
    due_date: "",
    condition_on_issue: "Excellent",
    quantity_issued: 1 // Default to borrowing at least 1
  });

  useEffect(() => {
    const fetchData = async () => {
      // Added 'quantity' to the selected fields
      const { data: items } = await supabase
        .from('inventory')
        .select('id, name, category, status, quantity')
        .gt('quantity', 0); // Only fetch items that actually have stock left

      if (items) {
        setAvailableItems(items);
      }
    };
    fetchData();
  }, [supabase]);

  const handleItemSelect = (item) => {
    setSelectedItemMaxQty(item.quantity);
    setFormData({ 
      ...formData, 
      inventory_id: item.id,
      quantity_issued: formData.quantity_issued > item.quantity ? item.quantity : formData.quantity_issued
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.inventory_id) {
      Swal.fire({
        icon: 'warning',
        title: 'Selection Required',
        text: 'Please select an item from the available list below before processing.',
        confirmButtonColor: '#6366f1'
      });
      return;
    }

    if (formData.quantity_issued > selectedItemMaxQty) {
      Swal.fire({
        icon: 'error',
        title: 'Insufficient Stock',
        text: `You cannot borrow ${formData.quantity_issued} items. Only ${selectedItemMaxQty} available.`,
        confirmButtonColor: '#6366f1'
      });
      return;
    }

    setLoading(true);

    try {

      const { error: issuanceError } = await supabase
        .from('issuance')
        .insert([{ ...formData, status: 'Issued' }]);

      if (issuanceError) throw issuanceError;

      const nextStockValue = selectedItemMaxQty - formData.quantity_issued;
      const nextStatusValue = nextStockValue === 0 ? 'Out of Stock' : 'Available';

      const { error: updateError } = await supabase
        .from('inventory')
        .update({ 
          quantity: nextStockValue,
          status: nextStatusValue 
        })
        .eq('id', formData.inventory_id);

      if (updateError) throw updateError;

      await Swal.fire({
        icon: 'success',
        title: 'Issuance Confirmed',
        text: 'The item has been marked as issued and the inventory quantity has been updated.', 
        background: '#ffffff',
        iconColor: '#6366f1',
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5',
          htmlContainer: 'text-muted small'
        }
      });

      router.push("/Inventory/issuance");
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Action Failed',
        text: `Unable to process your request: ${error.message || 'Please check your connection and try again.'}`,
        background: '#ffffff',
        iconColor: '#dc3545',
        timer: 4000,
        timerProgressBar: true,
        showConfirmButton: true,
        confirmButtonColor: '#dc3545',
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5',
          htmlContainer: 'text-muted small'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      <Sidebar />
      <div className="flex-grow-1">
        <Header />
        
        <main className="p-4 m-auto">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h5 className="fw-bold m-0 text-custom">Issue Inventory</h5>
              <p className="text-muted small">Authorize an item transfer to a department or staff member.</p>
            </div>
            <button className="btn btn-custom border-secondary btn-sm px-4"
                  onClick={() => router.back()}
                  style={{ fontSize: '12px' }} >
                  <i className="bi bi-arrow-left me-1"></i> 
                  <span>Back</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="row g-4">

            <div className="col-lg-7">
              <div className="card border-0 shadow-sm rounded-3 bg-white h-100">
                <div className="card-body p-4 d-flex flex-column">
                  <div className="border-bottom pb-2 mb-3">
                    <h6 className="fw-bold text-uppercase tracking-wider text-secondary mb-1" style={{ fontSize: '12px' }}>Asset Parameters</h6>
                    <p className="text-muted small mb-0">Select an available item directly from the list below.</p>
                  </div>
                  <div className="mb-4 flex-grow-1">
                    <label className="form-label text-dark fw-semibold mb-2" style={{ fontSize: '13px' }}>
                      Available Item List
                    </label>
                    
                    <div 
                      className="border rounded-3 bg-light overflow-auto p-2" 
                      style={{ maxHeight: '280px', minHeight: '200px' }} >
                      {availableItems.length === 0 ? (
                        <div className="d-flex flex-column align-items-center justify-content-center p-5 text-muted small h-100">
                          <i className="bi bi-box-seam fs-3 mb-2 text-secondary"></i>
                          <span>No items currently available for issuance.</span>
                        </div>
                      ) : (
                        availableItems.map((item) => {
                          const isSelected = formData.inventory_id === item.id;
                          return (
                            <div 
                              key={item.id} 
                              className={`p-3 mb-2 rounded-2 d-flex align-items-center justify-content-between border custom-item-row`}
                              style={{ 
                                cursor: 'pointer', 
                                fontSize: '13.5px',
                                transition: 'all 0.15s ease',
                                backgroundColor: isSelected ? '#f0f3ff' : '#ffffff',
                                borderColor: isSelected ? '#6366f1' : '#e0e0e0',
                                boxShadow: isSelected ? '0 2px 4px rgba(99, 102, 241, 0.1)' : 'none'
                              }}
                              onClick={() => handleItemSelect(item)} >
                              <div className="d-flex align-items-center gap-3">
                                <div className="text-primary fs-5 d-flex align-items-center">
                                  <i className={`bi ${isSelected ? 'bi-check-circle-fill text-indigo' : 'bi-circle text-muted'}`}></i>
                                </div>
                                <div>
                                  <span className={`d-block text-dark ${isSelected ? 'fw-bold' : 'fw-medium'}`}>{item.name}</span>
                                  <span className="text-muted small d-block" style={{ fontSize: '11px' }}>Category: {item.category}</span>
                                </div>
                              </div>
                              <div className="text-end">
                                <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill mb-1 d-inline-block" style={{ fontSize: '10px', padding: '5px 10px' }}>
                                  In Stock: {item.quantity}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="row g-3 mt-auto">
                    <div className="col-md-4">
                      <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '13px' }}>Quantity to Borrow</label>
                      <input 
                        required
                        type="number"
                        min="1"
                        max={selectedItemMaxQty || undefined} 
                        className="form-control border-1 bg-white p-2.5 shadow-sm-hover"
                        style={{ fontSize: '14px' }}
                        disabled={!formData.inventory_id}

                        value={formData.quantity_issued ?? ""}

                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData({
                            ...formData,
                            quantity_issued: val === "" ? "" : parseInt(val, 10)
                          });
                        }}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '13px' }}>Condition on Outtake</label>
                      <select 
                        className="form-select border-1 bg-white p-2.5 shadow-sm-hover"
                        style={{ fontSize: '14px' }}
                        value={formData.condition_on_issue}
                        onChange={(e) => setFormData({...formData, condition_on_issue: e.target.value})} >
                        <option value="Excellent">Excellent (New)</option>
                        <option value="Good Condition">Good / Normal</option>
                        <option value="Minor Scratches">Minor Scratches</option>
                        <option value="Requires Attention">Requires Attention</option>
                      </select>
                    </div>
                    
                    <div className="col-md-4">
                      <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '13px' }}>Return Due Date</label>
                      <input 
                        required
                        type="date" 
                        className="form-control border-1 bg-white p-2.5 shadow-sm-hover" 
                        style={{ fontSize: '14px' }}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="card border-0 shadow-sm rounded-3 bg-white h-100 d-flex flex-column justify-content-between">
                <div className="card-body p-4">
                  <div className="border-bottom pb-2 mb-4">
                    <h6 className="fw-bold text-uppercase tracking-wider text-secondary mb-1" style={{ fontSize: '12px' }}>Borrower Specifications</h6>
                    <p className="text-muted small mb-0">Record assignment destination identity details.</p>
                  </div>

                  <div className="mb-4">
                    <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '13px' }}>Recipient Full Name</label>
                    <input 
                      required
                      type="text" 
                      className="form-control border-1 bg-white p-2.5 shadow-sm-hover" 
                      style={{ fontSize: '14px' }}
                      placeholder="e.g., Dr. Jane Doe"
                      onChange={(e) => setFormData({...formData, borrower_name: e.target.value})}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '13px' }}>Responsible Department</label>
                    <select 
                      required
                      className="form-select border-1 bg-white p-2.5 shadow-sm-hover"
                      style={{ fontSize: '14px' }}
                      onChange={(e) => setFormData({...formData, department: e.target.value})} >
                      <option value="">Select organizational division...</option>
                      {['Science', 'Mathematics', 'ICT', 'P.E.', 'Arts', 'Admin'].map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn bg-purple w-100 shadow-sm text-white fw-semibold d-inline-flex align-items-center justify-content-center gap-2 rounded-2" 
                    style={{ fontSize: '14px', transition: 'all 0.15s ease' }}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Processing Assignment...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check2-circle fs-6"></i>
                        <span>Confirm & Dispatch Asset</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>

          {showNote && (
            <div 
              className="position-fixed bottom-0 end-0 m-4 shadow-lg border-start border-warning border-4 bg-white" 
              style={{ 
                zIndex: 1050, 
                maxWidth: '320px', 
                borderRadius: '12px',
                animation: 'slideUp 0.4s ease-out'
              }}
            >
              <div className="p-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-info-circle-fill text-warning"></i>
                    <span className="small fw-bold text-dark text-uppercase">System Note</span>
                  </div>
                  <button 
                    type="button" 
                    className="btn-close" 
                    style={{ fontSize: '0.65rem' }}
                    onClick={() => setShowNote(false)}
                  ></button>
                </div>
                <p className="m-0 text-muted" style={{fontSize: '12px', lineHeight: '1.5'}}>
                  The system will auto-update the inventory status. Please ensure the borrower has signed the physical liability form.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}