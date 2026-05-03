'use client';

import { useState, useEffect } from 'react';
import { createBrowserSupabaseClient } from '@/utils/supabaseClient';
import Swal from 'sweetalert2';

export default function EditModal({ isOpen, onClose, student, onSave }) {
  const supabase = createBrowserSupabaseClient ();

  const [formData, setFormData] = useState({
    full_name: '',
    sy_graduated: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student) {
      setFormData({
        full_name: student.full_name || '',
        sy_graduated: student.sy_graduated || ''
      });
    }
  }, [student]);

  if (!isOpen || !student) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('student_records')
      .update({ 
        full_name: formData.full_name, 
        sy_graduated: formData.sy_graduated,
        updated_at: new Date().toISOString()
      })
      .eq('id', student.id);

    setLoading(false);

    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: error.message,
        confirmButtonColor: '#ef4444'
      });
    } else {
      Swal.fire({
        icon: 'success',
        title: 'Changes Saved',
        toast: true,
        position: 'bottom-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      });

      if (onSave) onSave();
      onClose();
    }
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) : '---';
  };

  return (
    <div 
      className="modal fade show d-block" 
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)', zIndex: 1050 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-2xl">

          <div className="modal-header border-0 bg-white p-4 pb-0">
            <div className="d-flex align-items-center w-100">
              <div className="flex-shrink-0 me-3">
                <div 
                  className="bg-light d-flex align-items-center justify-content-center border"
                  style={{ width: '80px', height: '80px', overflow: 'hidden' }}  >
                  <img 
                    src="/images/secondary.png" 
                    alt="Student Profile" 
                    className="w-100 h-100 object-fit-contain p-2" 
                  />
                </div>
              </div>
              <div className="flex-grow-1">
                <h5 className="fw-bold text-custom mb-1">Update Student Information</h5>
                <p className="text-muted small mb-0">Record ID: <span className="font-monospace text-primary">{student.id.slice(0, 8)}</span></p>
              </div>
              <button type="button" className="btn-close align-self-start" onClick={onClose} disabled={loading}></button>
            </div>
          </div>

          <div className="modal-body p-4">
            <form onSubmit={handleUpdate}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">Full Name</label>
                <input 
                  style={{fontSize: '13px'}}
                  type="text" 
                  className="form-control bg-light px-3" 
                  value={formData.full_name} 
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">School Year Graduated</label>
                <input 
                  style={{fontSize: '13px'}}
                  type="text" 
                  className="form-control bg-light px-3" 
                  value={formData.sy_graduated} 
                  onChange={(e) => setFormData({...formData, sy_graduated: e.target.value})}
                  required
                />
              </div>

              <div className="row g-0 border-top pt-3 mb-4">
                <div className="col-6 border-end px-2">
                  <p className="text-muted small mb-0">Date Created</p>
                  <p className="fw-semibold small mb-0">{formatDate(student.created_at)}</p>
                </div>
                <div className="col-6 px-3">
                  <p className="text-muted small mb-0">Last Updated</p>
                  <p className="fw-semibold small mb-0 text-danger">{formatDate(student.updated_at)}</p>
                </div>
              </div>

              <div className="d-flex gap-3 mt-2">
                <button 
                  type="button"  style={{ fontSize: '12px' }}
                  className="btn btn-link text-decoration-none text-secondary fw-semibold w-100" 
                  onClick={onClose} 
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn bg-purple text-white shadow-sm w-100 py-2" 
                  style={{ fontSize: '12px' }}
                  disabled={loading}
                >
                  {loading ? (
                    <div className="spinner-border spinner-border-sm" role="status"></div>
                  ) : 'Update Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}