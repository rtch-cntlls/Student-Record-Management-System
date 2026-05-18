'use client';

import { useState } from "react";

export default function AddSupplierModal({ isOpen, onClose, onSave }) {
  const initialFormState = {
    name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "", 
    category: "IT Equipment",
  };

  const [newSupplier, setNewSupplier] = useState(initialFormState);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewSupplier((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(newSupplier);
    setNewSupplier(initialFormState);
  };

  return (
    <div 
      className="modal fade show d-block" 
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(4px)' }} 
      tabIndex="-1"
      role="dialog"
      aria-modal="true" >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 rounded shadow-lg overflow-hidden">

          <div className="modal-header bg-white border-bottom border-light px-4 py-3 align-items-center">
            <div>
              <h5 className="modal-title fw-bold text-dark mb-0 fs-6">Register New Supplier</h5>
              <p className="text-muted small mb-0" style={{ fontSize: '0.75rem' }}>Add details to create a new vendor partner profile.</p>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              style={{ fontSize: '0.8rem' }} 
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="modal-body p-4 bg-white">

              <div className="mb-3">
                <label htmlFor="supplier-name" className="form-label text-uppercase fw-semibold text-muted small mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.3px' }}>
                  Company / Vendor Name <span className="text-danger">*</span>
                </label>
                <input 
                  id="supplier-name"
                  type="text" 
                  name="name"
                  className="form-control form-control-sm border-light-subtle rounded-3 py-2 px-3 focus-ring focus-ring-light" 
                  placeholder="e.g. Acme Corporation"
                  required 
                  value={newSupplier.name} 
                  onChange={handleChange} 
                />
              </div>

              <div className="mb-3">
                <label htmlFor="supplier-contact" className="form-label text-uppercase fw-semibold text-muted small mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.3px' }}>
                  Primary Contact Person
                </label>
                <input 
                  id="supplier-contact"
                  type="text" 
                  name="contact_person"
                  className="form-control form-control-sm border-light-subtle rounded-3 py-2 px-3 focus-ring focus-ring-light" 
                  placeholder="e.g. Jane Doe"
                  value={newSupplier.contact_person} 
                  onChange={handleChange} 
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="supplier-email" className="form-label text-uppercase fw-semibold text-muted small mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.3px' }}>
                    Email Address
                  </label>
                  <input 
                    id="supplier-email"
                    type="email" 
                    name="email"
                    className="form-control form-control-sm border-light-subtle rounded-3 py-2 px-3 focus-ring focus-ring-light" 
                    placeholder="name@company.com"
                    value={newSupplier.email} 
                    onChange={handleChange} 
                  />
                </div>
                <div className="col-6">
                  <label htmlFor="supplier-phone" className="form-label text-uppercase fw-semibold text-muted small mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.3px' }}>
                    Phone Number
                  </label>
                  <input 
                    id="supplier-phone"
                    type="tel" 
                    name="phone"
                    className="form-control form-control-sm border-light-subtle rounded-3 py-2 px-3 focus-ring focus-ring-light" 
                    placeholder="+1 (555) 000-0000"
                    value={newSupplier.phone} 
                    onChange={handleChange} 
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="supplier-address" className="form-label text-uppercase fw-semibold text-muted small mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.3px' }}>
                  Office Address
                </label>
                <textarea 
                  id="supplier-address"
                  name="address"
                  rows="2"
                  className="form-control form-control-sm border-light-subtle rounded-3 py-2 px-3 focus-ring focus-ring-light" 
                  placeholder="e.g. Suite 404, Building Alpha, Tech Park Drive"
                  value={newSupplier.address} 
                  onChange={handleChange}
                  style={{ resize: 'none' }}
                />
              </div>

              <div className="mb-2">
                <label htmlFor="supplier-category" className="form-label text-uppercase fw-semibold text-muted small mb-1" style={{ fontSize: '0.65rem', letterSpacing: '0.3px' }}>
                  Category Segment
                </label>
                <select 
                  id="supplier-category"
                  name="category"
                  className="form-select form-select-sm border-light-subtle rounded-3 py-2 px-3 focus-ring focus-ring-light" 
                  value={newSupplier.category} 
                  onChange={handleChange} >
                  <option value="" disabled>Select Category Segment</option>

                  <option value="School & Office Supplies">School & Office Supplies</option>
                  <option value="Textbooks & Instructional Materials">Textbooks & Instructional Materials</option>
                  <option value="Laboratory & Science Materials">Laboratory & Science Materials</option>
                  <option value="Art & Music Supplies">Art & Music Supplies</option>

                  <option value="IT Hardware & Equipment">IT Hardware & Equipment</option>
                  <option value="Software & Digital Solutions">Software & Digital Solutions</option>
                  <option value="Network & Security Systems">Network & Security Systems</option>

                  <option value="Classroom & Office Furniture">Classroom & Office Furniture</option>
                  <option value="Laboratory & Specialized Fixtures">Laboratory & Specialized Fixtures</option>

                  <option value="Janitorial & Sanitation Supplies">Janitorial & Sanitation Supplies</option>
                  <option value="Hardware & Construction Materials">Hardware & Construction Materials</option>
                  <option value="Medical & First Aid Supplies">Medical & First Aid Supplies</option>
                  <option value="Electrical & Mechanical Parts">Electrical & Mechanical Parts</option>

                  <option value="Uniforms & Textiles">Uniforms & Textiles</option>
                  <option value="Sports & Athletics Equipment">Sports & Athletics Equipment</option>
                  <option value="Food & Catering Services">Food & Catering Services</option>
                  <option value="General Merchandise">General Merchandise / Others</option>
                </select>
              </div>

            </div>

            <div className="modal-footer bg-light border-top border-light-subtle p-3 px-4 d-flex justify-content-end gap-2">
              <button 
                type="button" 
                className="btn btn-sm btn-light bg-white border border-light-subtle fw-medium px-3 rounded-3 shadow-sm text-secondary" 
                onClick={onClose} >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-sm bg-purple text-white fw-medium px-4 rounded-3 shadow-sm" >
                Save Partner
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}