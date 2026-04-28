'use client'

import { Suspense } from 'react';
import Sidebar from "../../../../components/formSidebar";
import Header from "../../../../components/header";
import { useUploadForm } from "./useUploadForm";
import { useRouter } from 'next/navigation'; 

function UpdateContent() {
    const router = useRouter();
    const { file, loading, handleFileChange, handleUpload, studentName } = useUploadForm();
  
    return (
      <div className="animate-fade-in">
        <div className="d-flex align-items-between justify-content-between">
            <button 
                className="btn btn-custom border-secondary btn-sm px-3 "
                onClick={() => router.back()}
                style={{ fontSize: '12px'}} >
                <i className="bi bi-arrow-left me-1"></i> 
                <span>Back</span>
            </button>
        </div>
  
        <div className="bg-white rounded-4 shadow-sm border-0 overflow-hidden">
          <div className="p-4 border-bottom bg-light bg-gradient">
            <div className="d-flex align-items-center gap-3">
              <div className="bg-purple bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}>
                <i className="bi bi-person-badge bi-fs"></i>
              </div>
              <div>
                <p className="text-muted small mb-0">Uploading for student</p>
                <h6 className="mb-0 fw-bold">{studentName || 'Checking Records...'}</h6>
              </div>
            </div>
          </div>
  
          <div className="p-4 p-md-5">
            <form onSubmit={handleUpload}>
              <div 
                className={`position-relative mb-4 border border-2 border-dashed rounded-4 p-5 text-center transition-all ${file ? 'border-success bg-success bg-opacity-10' : 'border-light-subtle hover-bg-light'}`}
                style={{ cursor: 'pointer', transition: '0.3s' }} >
                <input 
                  type="file" 
                  id="fileUpload"
                  className="position-absolute top-0 start-0 w-100 h-100 opacity-0" 
                  style={{ cursor: 'pointer' }}
                  onChange={handleFileChange} 
                  accept=".pdf,image/*"
                  required  />
                
                <div className="py-2">
                  {file ? (
                    <>
                      <div className="bg-success text-white rounded-circle d-inline-flex px-3 py-2 mb-3 shadow-sm">
                        <i className="bi bi-check-lg fs-3"></i>
                      </div>
                      <h6 className="fw-bold text-success mb-1">File Selected!</h6>
                      <p className="text-muted small mb-0">{file.name}</p>
                    </>
                  ) : (
                    <>
                      <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex px-3 py-2 mb-3">
                        <i className="bi bi-cloud-arrow-up fs-3"></i>
                      </div>
                      <h6 className="fw-bold mb-1">Click or drag to upload Form 137</h6>
                      <p className="text-muted small">PDF, PNG, or JPG (Max 5MB)</p>
                    </>
                  )}
                </div>
              </div>
  
              <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-4">
                <button 
                  type="submit" 
                  className="btn btn-sm rounded-pill px-5 bg-purple fw-semibold shadow-sm" 
                  disabled={loading || !file}  >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Processing...
                    </>
                  ) : (
                    'Upload Document'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

export default function UpdatePage() {
  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1 bg-light">
        <Header />
        <main className="p-lg-4">
          <div className="mx-auto">
            <Suspense fallback={<div>Loading form...</div>}>
              <UpdateContent />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}