'use client'

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function ViewModal({ itemId, onClose }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItemDetails = async () => {
      setLoading(true);
      try {
        const supabase = createBrowserSupabaseClient(); 

        const { data, error } = await supabase
          .from('inventory')
          .select('*')
          .eq('id', itemId)
          .single();

        if (error) throw error;
        setItem(data);
      } catch (err) {
        console.error("Error fetching item details:", err.message);
      } finally {
        setLoading(false);
      }
    };

    if (itemId) fetchItemDetails();
  }, [itemId]);;

  if (!itemId) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }} tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded">
          <div className="modal-header border-0 bg-light rounded-top-4">
            <h6 className="modal-title fw-bold text-dark">
              <i className="bi bi-info-circle me-2"></i>Item Specifications
            </h6>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          
          <div className="modal-body p-4">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2 text-muted">Retrieving full records...</p>
              </div>
            ) : item ? (
              <div className="row g-4">

                <div className="col-md-4 text-center">
                  <img 
                    src={item.image || "/placeholder.png"} 
                    alt={item.name} 
                    className="img-fluid rounded-3 shadow-sm border mb-3"
                    style={{ maxHeight: '250px', width: '100%', objectFit: 'cover' }}
                  />
                  <div 
                    style={{ fontSize: '12px' }}
                    className={`badge w-100 py-2 ${item.status === 'Available' ? 'bg-success' : 'bg-purple'}`}>
                    Status: {item.status || "Unknown"}
                  </div>
                </div>

                <div className="col-md-8">
                  <div className="row g-3">
                    <div className="col-12">
                      <h3 className="fw-bold mb-0 text-custom">{item.name}</h3>
                      <span className="text-muted small">System ID: {item.id}</span>
                    </div>

                    <div className="col-md-6">
                      <label className="text-uppercase text-muted fw-bold small">Category</label>
                      <p className="mb-0 text-dark fw-medium text-uppercase">{item.category || "Uncategorized"}</p>
                    </div>

                    <div className="col-md-6">
                      <label className="text-uppercase text-muted fw-bold small">Current Stock</label>
                      <p className="mb-0 text-dark fw-medium">{item.quantity} {item.unit || 'units'}</p>
                    </div>

                    <div className="col-12">
                      <label className="text-uppercase text-muted fw-bold small">Description</label>
                      <p className="mb-0 text-secondary">{item.description || "No description provided."}</p>
                    </div>
                  </div>
                </div>

                <div className="col-12"><hr className="my-1" /></div>
                
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded-3">
                    <label className="text-uppercase text-muted fw-bold small d-block mb-1">Location</label>
                    <span className="text-dark fw-semibold"><i className="bi bi-geo-alt me-1"></i>{item.room_location || "Not assigned"}</span>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 bg-light rounded-3">
                    <label className="text-uppercase text-muted fw-bold small d-block mb-1">Assigned To</label>
                    <span className="text-dark fw-semibold"><i className="bi bi-person me-1"></i>{item.assigned_to || "Unassigned"}</span>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 bg-light rounded-3">
                    <label className="text-uppercase text-muted fw-bold small d-block mb-1">Unit Price</label>
                    <span className="text-success fw-bold">₱{Number(item.price || 0).toLocaleString()}</span>
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="text-uppercase text-muted fw-bold small">Supplier</label>
                  <p className="mb-0 text-dark">{item.supplier || "Not specified"}</p>
                </div>

                <div className="col-md-6">
                  <label className="text-uppercase text-muted fw-bold small">Purchase Date</label>
                  <p className="mb-0 text-dark">{formatDate(item.purchase_date)}</p>
                </div>
                <div className="col-12 mt-4">
                    <div className="d-flex justify-content-between border-top pt-2">
                        <small className="text-muted">Created: {formatDate(item.created_at)}</small>
                        <small className="text-muted">Last System Update: {formatDate(item.updated_at)}</small>
                    </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">Error: Could not find record.</div>
            )}
          </div>
          
          <div className="modal-footer border-0 bg-light rounded-bottom-4">
            <button type="button" 
              style={{ fontSize: '12px'}}
              className="btn bg-purple btn-sm px-4 py-2" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}