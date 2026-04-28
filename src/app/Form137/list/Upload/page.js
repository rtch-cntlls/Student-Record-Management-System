'use client'

import Sidebar from "../../../../components/formSidebar";
import Header from "../../../../components/header"; 
import { useUploadFile } from "../useUploadFile";

export default function UploadFilePage() {

  const { 
    files, uploading, error, handleFileChange, handleUpload, router 
  } = useUploadFile();

  return (
    <div className="d-flex min-vh-100 bg-white">
      <Sidebar />
      
      <div className="d-flex flex-column flex-grow-1 bg-light">
        <Header />

        <main className="flex-grow-1 p-md-4">
          <div className="mx-auto">
            <header className="d-flex justify-content-between align-items-center"> 
              <div>
                <h5 className="text-custom fw-bold tracking-tight text-dark">Upload Student Records</h5>
                <p className="text-muted">Upload one or more Form 137 images to scan for student information.</p>
              </div>
              <div>
                <button 
                  className="btn btn-custom border-secondary btn-sm px-3 "
                  onClick={() => router.back()}
                  style={{ fontSize: '12px', fontWeight: '500' }} >
                  <i className="bi bi-arrow-left me-1"></i> 
                  <span>Back</span>
                </button>
              </div>
            </header>

            <div className="bg-white border p-lg-5 shadow-sm rounded-3">
              <form onSubmit={handleUpload}>
                <div 
                  className={`upload-zone position-relative border-2 border-dashed rounded-4 p-5 text-center transition-all 
                    ${files.length > 0 ? 'border-primary bg-primary-light' : 'border-light-subtle'}`}
                  style={{ 
                    cursor: 'pointer',
                    backgroundColor: files.length > 0 ? '#f0f7ff' : '#fcfcfd',
                    transition: 'all 0.2s ease-in-out'
                  }}
                  onClick={() => document.getElementById('fileInput').click()} >
                  
                  <input type="file" 
                    id="fileInput"
                    multiple 
                    hidden 
                    accept=".jpg,.jpeg,.png" 
                    onChange={handleFileChange} />
                  
                  <div className="upload-icon-wrapper mb-4">
                    <div className={`mx-auto d-flex align-items-center justify-content-center rounded-circle 
                      ${files.length > 0 ? 'bg-primary text-white' : 'bg-light text-secondary'}`}
                      style={{ width: '64px', height: '64px' }}>
                      <i className={`bi ${files.length > 0 ? 'bi-files' : 'bi-cloud-arrow-up'} fs-3`}></i>
                    </div>
                  </div>
                  
                  {files.length > 0 ? (
                    <div className="animate-fade-in">
                      <h5 className="fw-semibold text-dark mb-1">
                        {files.length === 1 ? files[0].name : `${files.length} files selected`}
                      </h5>
                      <p className="text-secondary small mb-3">
                        Total size: {(files.reduce((acc, f) => acc + f.size, 0) / 1024 / 1024).toFixed(2)} MB
                      </p>
           
                      <ul className="list-unstyled small text-muted mb-3">
                        {files.slice(0, 3).map((f, i) => (
                           <li key={i} className="text-truncate mx-auto" style={{maxWidth: '250px'}}>{f.name}</li>
                        ))}
                        {files.length > 3 && <li>...and {files.length - 3} more</li>}
                      </ul>

                      <button 
                        type="button" 
                        className="btn btn-link text-danger text-decoration-none small fw-medium"
                        onClick={(e) => { 
                          e.stopPropagation(); 
     
                          handleFileChange({ target: { files: [] } }); 
                        }}
                      >
                        Clear selection
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h5 className="fw-bold text-dark">Drop your files here</h5>
                      <p className="text-muted small mx-auto mb-0" style={{ maxWidth: '300px' }}>
                        Support for JPG, JPEG and PNG. Select multiple images at once.
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="mt-4 p-3 rounded-3 bg-danger-subtle border-0 d-flex align-items-center gap-3">
                    <i className="bi bi-exclamation-circle-fill text-danger"></i>
                    <span className="text-danger-emphasis small fw-medium">{error}</span>
                  </div>
                )}

                <div className="d-flex flex-column flex-sm-row gap-3 mt-5">
                  <button 
                    type="submit" 
                    className="btn bg-purple btn-sm px-4 rounded-pill fw-medium d-flex align-items-center justify-content-center gap-2 shadow-sm"
                    disabled={files.length === 0 || uploading}  >
                    {uploading ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Processing {files.length} Files...</span>
                      </>
                    ) : (
                      <>Upload</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}