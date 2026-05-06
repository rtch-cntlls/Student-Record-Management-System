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
  }, [itemId]);

  if (!itemId) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const DetailItem = ({ label, value, icon, className = "" }) => (
    <div className={`mb-3 ${className}`}>
      <label className="text-uppercase text-muted fw-bold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
        {label}
      </label>
      <div className="d-flex align-items-center gap-2 mt-1">
        {icon && <span className="text-dark">{icon}</span>}
        <span className="text-dark fw-medium">{value || "—"}</span>
      </div>
    </div>
  );

  return (
    <div 
      className="modal d-block" 
      style={{ 
        backgroundColor: 'rgba(15, 23, 42, 0.6)', 
        backdropFilter: 'blur(4px)',
        zIndex: 1050 
      }} 
      onClick={onClose} >
      <div 
        className="modal-dialog modal-lg modal-dialog-centered" 
        onClick={(e) => e.stopPropagation()} >
        <div className="modal-content border-0 shadow-2xl rounded overflow-hidden">

          <div className="modal-header border-bottom bg-white px-4 py-3 d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-box-seam text-dark"></i>
              <p className="modal-title fw-bold text-dark mb-0">Item Details</p>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              onClick={onClose} 
              aria-label="Close"></button>
          </div>

          <div className="modal-body p-0">
            {loading ? (
              <div className="p-5 text-center">
                <div className="spinner-grow text-primary spinner-grow-sm me-2" role="status"></div>
                <span className="text-muted fw-medium">Syncing data...</span>
              </div>
            ) : item ? (
              <div className="container-fluid p-0">
                <div className="row g-0">

                  <div className="col-md-5 bg-light p-4 border-end">
                    <div className="position-relative mb-4">
                      <img 
                        src={item.image || "/placeholder.png"} 
                        alt={item.name} 
                        className="img-fluid rounded-4 shadow-sm bg-white p-2 border"
                        style={{ width: '100%', aspectRatio: '1/1', objectFit: 'contain' }} />
                      <span className={`badge position-absolute top-0 end-0 m-3 py-2 px-3 rounded-pill shadow-sm ${
                        item.status === 'Available' ? 'bg-success' : 'bg-warning text-dark'
                      }`}>
                        {item.status || "Unknown"}
                      </span>
                    </div>
                    
                    <div className="bg-white rounded-3 p-3 border shadow-sm">
                        <DetailItem label="Base Price" value={`₱${Number(item.price || 0).toLocaleString()}`} icon={<i className="bi bi-tags"></i>} />
                        <DetailItem label="Total Value" value={`₱${(Number(item.price || 0) * (item.quantity || 0)).toLocaleString()}`} icon={<i className="bi bi-calculator"></i>} />
                    </div>
                  </div>

                  <div className="col-md-7 p-4">
                    <div className="mb-4">
                      <h4 className="fw-bold text-custom mb-1">{item.name}</h4>
                      <span className="badge bg-light text-muted font-monospace">ID: {item.id}</span>
                    </div>

                    <div className="row">
                      <DetailItem className="col-6" label="Category" value={item.category} icon={<i className="bi bi-collection"></i>} />
                      <DetailItem className="col-6" label="In Stock" value={`${item.quantity} ${item.unit || 'units'}`} icon={<i className="bi bi-stack"></i>} />
                      <DetailItem className="col-6" label="Location" value={item.room_location} icon={<i className="bi bi-geo-alt"></i>} />
                      <DetailItem className="col-6" label="Assigned To" value={item.assigned_to} icon={<i className="bi bi-person-badge"></i>} />
                      
                      <div className="col-12 mt-2">
                        <label className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: '10px' }}>Description</label>
                        <p className="text-secondary small lh-base p-3 bg-light rounded-3">
                          {item.description || "No specific notes recorded for this asset."}
                        </p>
                      </div>

                      <div className="col-6 mt-2">
                        <DetailItem label="Supplier" value={item.supplier} icon={<i className="bi bi-truck"></i>} />
                      </div>
                      <div className="col-6 mt-2">
                        <DetailItem label="Purchase Date" value={formatDate(item.purchase_date)} icon={<i className="bi bi-calendar3"></i>} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="bi bi-exclamation-circle text-danger display-4"></i>
                <h5 className="mt-3">Record Not Found</h5>
                <p className="text-muted">The item may have been moved or deleted.</p>
              </div>
            )}
          </div>

          <div className="modal-footer bg-light border-top px-4 py-3">
            <div className="me-auto d-none d-sm-block">
              <small className="text-muted d-block" style={{ fontSize: '11px' }}>Created: {formatDate(item?.created_at)}</small>
              <small className="text-muted d-block" style={{ fontSize: '11px' }}>Modified: {formatDate(item?.updated_at)}</small>
            </div>
            <button 
                style={{ fontSize: '12px'}}
                type="button" 
                className="btn btn-outline-secondary btn-sm px-4 rounded-pill fw-semibold" 
                onClick={onClose} >
              Cancel
            </button>
            <button 
                style={{ fontSize: '12px'}}
                type="button" 
                className="btn bg-purple btn-sm px-4 rounded-pill fw-semibold shadow-sm"
                onClick={() => window.print()}  >
              <i className="bi bi-printer me-2"></i>Print Label
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}