'use client'

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 

export default function EditModal({ itemId, onClose, onRefresh }) {
  const supabase = createBrowserSupabaseClient();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    quantity: 0,
    price: 0,
    unit: '',
    room_location: '',
    purchase_date: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchItem() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('inventory')
          .select('*')
          .eq('id', itemId)
          .single();

        if (error) throw error;
        if (data) setFormData(data);
      } catch (err) {
        console.error("Fetch Error:", err.message);
        Swal.fire("Error", "Could not load item details", "error");
        onClose();
      } finally {
        setLoading(false);
      }
    }
    if (itemId) fetchItem();
  }, [itemId, onClose]); 

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { status, assigned_to, ...updatePayload } = formData;

      const { error } = await supabase
        .from('inventory')
        .update({
          ...updatePayload,
          quantity: parseInt(formData.quantity) || 0,
          price: parseFloat(formData.price) || 0,
          updated_at: new Date().toISOString() 
        })
        .eq('id', itemId);

      if (error) throw error;

      Swal.fire({
        icon: 'success',
        title: 'Item Updated',
        text: `Changes saved successfully`,
        background: '#ffffff',
        iconColor: '#6366f1',
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          popup: 'rounded-4 border-0 shadow-lg',
          title: 'fw-bold fs-5',
          htmlContainer: 'text-muted small'
        }
      });
      onRefresh(); 
      onClose();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: `Could not save changes: ${err.message}`,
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
      setSaving(false);
    }
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }} tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded">
          <div className="modal-header border-0 bg-light rounded-top-4">
            <h6 className="modal-title fw-bold text-dark">
              <i className="bi bi-pencil-square me-2"></i>Edit Item Details
            </h6>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          {loading ? (
            <div className="modal-body text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="text-uppercase text-muted fw-bold small">Item Name</label>
                    <input name="name" className="form-control form-control-sm" value={formData.name || ''} onChange={handleChange} required />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="text-uppercase text-muted fw-bold small">Category</label>
                    <input name="category" className="form-control form-control-sm" value={formData.category || ''} onChange={handleChange} />
                  </div>

                  <div className="col-md-6">
                    <label className="text-uppercase text-muted fw-bold small">Location</label>
                    <input name="room_location" className="form-control form-control-sm" value={formData.room_location || ''} onChange={handleChange} />
                  </div>

                  <div className="col-md-6">
                    <label className="text-uppercase text-muted fw-bold small">Quantity</label>
                    <input type="number" name="quantity" className="form-control form-control-sm" value={formData.quantity || 0} onChange={handleChange} />
                  </div>

                  <div className="col-md-6">
                    <label className="text-uppercase text-muted fw-bold small">Price</label>
                    <input type="number" step="0.01" name="price" className="form-control form-control-sm" value={formData.price || 0} onChange={handleChange} />
                  </div>

                  <div className="col-12">
                    <label className="text-uppercase text-muted fw-bold small">Description</label>
                    <textarea name="description" className="form-control form-control-sm" rows="3" value={formData.description || ''} onChange={handleChange} />
                  </div>
                </div>
              </div>

              <div className="modal-footer border-0 bg-light rounded-bottom-4">
                <button type="button" className="btn btn-secondary btn-sm px-4" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn bg-purple btn-sm px-4" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}