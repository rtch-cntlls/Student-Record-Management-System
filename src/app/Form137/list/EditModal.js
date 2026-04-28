'use client'

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabaseClient';
import Swal from 'sweetalert2';

export default function EditModal({ isOpen, onClose, student, onSave }) {
  const supabase = createClient();
  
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
        sy_graduated: formData.sy_graduated 
      })
      .eq('id', student.id);

    setLoading(false);

    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: error.message,
        confirmButtonColor: '#d33'
      });
    } else {
      Swal.fire({
        icon: 'success',
        title: 'Saved!',
        text: 'Student record has been updated successfully.',
        timer: 2000,
        showConfirmButton: false
      });

      if (typeof onSave === 'function') onSave();
      onClose();
    }
  }
  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-light">
            <h5 className="modal-title fw-bold">Edit Student Record</h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={loading}></button>
          </div>
          <div className="modal-body p-4">
            <form onSubmit={handleUpdate}>
              <div className="mb-3">
                <label className="form-label small text-muted text-uppercase">Full Name</label>
                <input  type="text" 
                  className="form-control" 
                  value={formData.full_name} 
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small text-muted text-uppercase">S.Y. Graduated</label>
                <input type="text" 
                  className="form-control" 
                  value={formData.sy_graduated} 
                  onChange={(e) => setFormData({...formData, sy_graduated: e.target.value})}
                  required
                />
              </div>
              <div className="modal-footer border-top-0 px-0 pb-0">
                <button type="button" className="btn btn-light btn-sm" 
                  onClick={onClose} 
                  disabled={loading} >
                  Cancel
                </button>
                <button type="submit" 
                  className="btn bg-purple btn-sm px-4" 
                  disabled={loading} >
                  {loading ? 'Updating...' : 'Update Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}