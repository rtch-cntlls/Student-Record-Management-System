'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from "../../../../components/formSidebar";
import Header from "../../../../components/header";
import { createBrowserSupabaseClient } from '@/utils/supabaseClient';
import Swal from 'sweetalert2';

export default function CreateStudent() {
  const supabase = createBrowserSupabaseClient ();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const [formData, setFormData] = useState({
    full_name: '', 
    sy_graduated: '',
    status: 'Pending', 
    form_137_url: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let uploadedUrl = '';
      if (file) {
        const filePath = `uploads/${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage.from('form137_files').upload(filePath, file);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('form137_files').getPublicUrl(filePath);
        uploadedUrl = publicUrl;
      }

      const { error } = await supabase.from('student_records').insert([{ ...formData, form_137_url: uploadedUrl }]);
      if (error) throw error;

      Swal.fire({
        icon: 'success',
        title: 'Registration Successful',
        text: `A new record for ${formData.full_name} has been securely created.`,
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
      router.push('/Form137/list');
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Submission Failed', text: err.message });
      setLoading(false);
    }
  };

  return (
    <div className="d-flex min-vh-100" style={{ backgroundColor: "#F3F4F6" }}>
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1">
        <Header />

        <main className="flex-grow-1 p-md-4">
          <div className="container-fluid">
            <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
              <div>
                <h5 className="fw-bold text-custom mb-0">Insert New Student Record</h5>
              </div>
              <button 
                  className="btn btn-custom border-secondary btn-sm px-4 "
                  onClick={() => router.back()}
                  style={{ fontSize: '12px' }} >
                  <i className="bi bi-arrow-left me-1"></i> 
                  <span>Back</span>
                </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-4">
   
                <div className="col-lg-7">
                  <div className="card border shadow-sm h-100">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center mb-4">
                        <div className="bg-primary bg-opacity-10 text-custom rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                          <i className="bi bi-person-fill bi-fs"></i>
                        </div>
                        <h6 className="card-title mb-0 fw-bold">Primary Information</h6>
                      </div>

                      <div className="mb-4">
                        <label className="form-label fw-bold text-dark mb-1">Full Name</label>
                        <input 
                          type="text" 
                          name="full_name" 
                          className="form-control form-control-lg bg-light border" style={{ fontSize: '12px' }} 
                          placeholder="e.g. Dela Cruz, Juan Santos" 
                          required 
                          value={formData.full_name} 
                          onChange={handleChange} 
                        />
                        <div className="form-text text-muted">Format: Last Name, First Name Middle Name</div>
                      </div>

                      <div className="mb-0">
                        <label className="form-label fw-bold text-dark mb-1">School Year Graduated</label>
                        <input 
                          type="text" 
                          name="sy_graduated" 
                          className="form-control form-control-lg bg-light border" style={{ fontSize: '12px' }} 
                          placeholder="2025-2026" 
                          required 
                          value={formData.sy_graduated} 
                          onChange={handleChange} 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="d-flex flex-column gap-4">

                    <div className="card border shadow-sm" style={{ borderRadius: '12px' }}>
                      <div className="card-body p-4">
                        <label className="form-label fw-bold text-dark small mb-2">Record Status</label>
                        <select 
                          name="status" 
                          className="form-select form-select-sm border bg-light fw-medium" 
                          value={formData.status} 
                          onChange={handleChange} >
                          <option value="Pending">🟡 Pending Review</option>
                          <option value="Released">🟢 Released</option>
                        </select>
                      </div>
                    </div>

                    <div className="card border shadow-sm" style={{ borderRadius: '12px' }}>
                      <div className="card-body p-4">
                        <label className="form-label fw-bold text-dark small mb-2">SF10 / Form 137 File</label>
                        <div 
                          className={`position-relative border-2 border-dashed rounded-3 p-4 text-center transition-all ${file ? 'border-primary bg-primary bg-opacity-10' : 'border-light-subtle bg-light'}`}
                          style={{ borderStyle: 'dashed' }}>
                          <input 
                            type="file" 
                            className="position-absolute top-0 start-0 w-100 h-100 opacity-0" 
                            onChange={handleFileChange} 
                            accept=".pdf,.jpg,.png" 
                            style={{ cursor: 'pointer' }}/>
                          <i className={`bi ${file ? 'bi-file-check-fill text-primary' : 'bi-cloud-arrow-up text-muted'} h1 d-block mb-2`}></i>
                          <span className="d-block small fw-medium text-dark">
                            {file ? file.name : "Drag & drop or click"}
                          </span>
                          {!file && <span className="text-muted" style={{ fontSize: '11px' }}>Supported: PDF, JPG, PNG</span>}
                        </div>
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={loading} 
                      className="btn bg-purple btn-sm w-100 rounded-3 py-2 shadow-sm border-0"
                      style={{ transition: 'all 0.2s ease', fontSize: '12px' }} >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm me-2"></span>
                      ) : (
                        <><i className="bi bi-check-circle-fill me-2"></i> Complete Registration</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}