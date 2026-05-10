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
  
  const [formData, setFormData] = useState({
    inventory_id: "",
    borrower_name: "",
    department: "",
    due_date: "",
    condition_on_issue: "Excellent"
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: items } = await supabase
        .from('inventory')
        .select('id, name, category, status')
        .eq('status', 'Available');

      if (items) {
        setAvailableItems(items);
      }
    };
    fetchData();
  }, [supabase]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error: issuanceError } = await supabase
        .from('issuance')
        .insert([{ ...formData, status: 'Issued' }]);

      if (issuanceError) throw issuanceError;

      const { error: updateError } = await supabase
        .from('inventory')
        .update({ status: 'In Use' })
        .eq('id', formData.inventory_id);

      if (updateError) throw updateError;

      await Swal.fire({
        icon: 'success',
        title: 'Issuance Confirmed',
        text: 'The item has been marked as issued and the inventory status has been updated.', 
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
              <h5 className="fw-bold m-0 text-dark">Issue Inventory</h5>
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
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body p-4">
                <p className="fw-bold mb-4 text-uppercase text-custom">Asset Selection</p>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold text-muted text-uppercase">Select Available Asset</label>
                    <select 
                      required
                      className="form-select form-select-sm py-2 bg-light"
                      onChange={(e) => setFormData({...formData, inventory_id: e.target.value})}  >
                      <option value="">Select Available Items</option>
                      {availableItems.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name} • {item.category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label small fw-semibold text-muted text-uppercase">Condition on Issue</label>
                      <select 
                        className="form-select form-select-sm bg-light py-2"
                        value={formData.condition_on_issue}
                        onChange={(e) => setFormData({...formData, condition_on_issue: e.target.value})} >
                        <option value="Excellent">Excellent (New)</option>
                        <option value="Good Condition">Good Condition</option>
                        <option value="Minor Scratches">Minor Scratches</option>
                        <option value="Requires Attention">Requires Attention</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-muted text-uppercase">Return Due Date</label>
                      <input 
                        required
                        type="date" 
                        className="form-control border-0 bg-light py-2" 
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body p-4">
                  <p className="fw-bold mb-4 text-uppercase text-custom">Borrower Details</p>
                  <div className="mb-4">
                    <label className="form-label small fw-semibold text-muted text-uppercase">Full Name</label>
                    <input 
                      required
                      type="text" 
                      className="form-control border-0 bg-light py-2" 
                      placeholder="Enter staff/student name"
                      onChange={(e) => setFormData({...formData, borrower_name: e.target.value})}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold text-muted text-uppercase">Department</label>
                    <select 
                      required
                      className="form-select form-select-sm border-0 bg-light py-2"
                      onChange={(e) => setFormData({...formData, department: e.target.value})} >
                      <option value="">Choose Department...</option>
                      {['Science', 'Mathematics', 'ICT', 'P.E.', 'Arts', 'Admin'].map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn bg-purple w-100 btn-sm py-2 shadow-sm d-flex align-items-center justify-content-center gap-2" >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm" role="status"></span>
                    ) : (
                      <>Confirm Issuance</>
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