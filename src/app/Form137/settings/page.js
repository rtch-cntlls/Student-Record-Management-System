'use client'
import { useEffect, useState } from "react";
import { createClient } from "../../../utils/supabaseClient"; 
import Sidebar from "../../../components/formSidebar";
import Swal from "sweetalert2";

export default function Settings() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const [usage, setUsage] = useState({ db: 0, storage: 0, total: 0 });

  const TOTAL_QUOTA = 1524 * 1024 * 1024; 

  useEffect(() => {
    async function fetchSystemHealth() {
      try {
        const { data, error } = await supabase.rpc('get_system_usage');
        if (error) throw error;

        if (data && data[0]) {
          const db = parseInt(data[0].db_size_bytes);
          const storage = parseInt(data[0].storage_size_bytes);
          setUsage({
            db,
            storage,
            total: db + storage
          });
        }
      } catch (err) {
        console.error("Error fetching system usage:", err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchSystemHealth();
  }, []);

  const handleBackup = async () => {
    setBackingUp(true);
    try {

      const { data, error } = await supabase.from('student_records').select('*');
      
      if (error) throw error;


      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
 
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `NCES_Backup_${new Date().toISOString().split('T')[0]}.json`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      Swal.fire({
        icon: 'success',
        title: 'Backup Successful',
        text: 'Your student records have been exported to JSON.',
        confirmButtonColor: '#0d6efd'
      });

    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Backup Failed',
        text: err.message
      });
    } finally {
      setBackingUp(false);
    }
  };

  const formatBytes = (bytes, forceGB = false) => {
    const k = 1024;
    if (bytes <= 0) return forceGB ? '0.00 GB' : '0 Bytes';
    if (forceGB) return (bytes / (k * k * k)).toFixed(2) + ' GB';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const usagePercent = Math.min((usage.total / TOTAL_QUOTA) * 100, 100);

  return (  
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1" style={{ backgroundColor: "#F8F9FA" }}>
        <div className="container-fluid p-4 p-lg-4">
          
          <div className="mb-5">
            <h4 className="fw-bold text-dark mb-1">System Configuration</h4>
            <p className="text-muted small">Monitoring Supabase Free Tier resources (1.5GB Total Limit).</p>
          </div>

          <div className="mx-auto">

            <div className="mb-5">
              <h6 className="text-uppercase text-muted fw-bold mb-3 ls-wide" style={{ fontSize: '11px' }}>Resource Utilization</h6>
              <div className="card border-0 shadow-sm rounded-4 p-4">
                {loading ? (
                  <div className="text-center py-3">
                    <div className="spinner-border spinner-border-sm text-secondary" role="status"></div>
                  </div>
                ) : (
                  <>
                    <div className="d-flex justify-content-between align-items-end mb-2">
                      <h6 className="fw-bold mb-0">Total Server Usage</h6>
                      <span className={`badge rounded-pill ${usagePercent > 80 ? 'bg-danger' : 'bg-success'}`}>
                        {usagePercent.toFixed(1)}% of Free Tier
                      </span>
                    </div>
                    
                    <div className="progress mb-3" style={{ height: '10px', borderRadius: '5px' }}>
                      <div 
                        className={`progress-bar ${usagePercent > 80 ? 'bg-danger' : 'bg-success'}`} 
                        style={{ width: `${usagePercent}%` }}
                      ></div>
                    </div>

                    <div className="row g-3 text-center text-md-start">
                      <div className="col-6 col-md-4">
                        <div className="p-2 border-start border-3 border-primary">
                          <small className="text-muted d-block">Database (Max 500MB)</small>
                          <span className="fw-bold">{formatBytes(usage.db)}</span>
                        </div>
                      </div>
                      <div className="col-6 col-md-4">
                        <div className="p-2 border-start border-3 border-info">
                          <small className="text-muted d-block">Storage (Max 1GB)</small>
                          <span className="fw-bold">{formatBytes(usage.storage)}</span>
                        </div>
                      </div>
                      <div className="col-12 col-md-4">
                        <div className="p-2 border-start border-3 border-dark">
                          <small className="text-muted d-block">Available Quota</small>
                          <span className="fw-bold text-dark">
                             {formatBytes(TOTAL_QUOTA - usage.total, true)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mb-5">
              <h6 className="text-uppercase text-muted fw-bold mb-3 ls-wide" style={{ fontSize: '11px' }}>Data Management</h6>
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <div className="row align-items-center">
                  <div className="col-md-8">
                    <h6 className="fw-bold mb-1">Manual Database Backup</h6>
                    <p className="text-muted small mb-0">Download a local copy of all student records in JSON format to keep your data safe.</p>
                  </div>
                  <div className="col-md-4 text-md-end mt-3 mt-md-0">
                    <button 
                      onClick={handleBackup} 
                      disabled={backingUp}
                      className="btn btn-outline-dark px-4 fw-bold shadow-sm btn-sm"
                    >
                      {backingUp ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Processing...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-download me-2"></i> Create Backup
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}