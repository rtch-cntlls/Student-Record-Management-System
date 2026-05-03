'use client'
import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "../../../utils/supabaseClient"; 
import Sidebar from "../../../components/formSidebar";
import Header from "../../../components/header";
import Swal from "sweetalert2";

export default function Settings() {
  const supabase = createBrowserSupabaseClient ();
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const [usage, setUsage] = useState({ db: 0, storage: 0, total: 0 });
  
  const [stats, setStats] = useState({ 
    lastLogin: null, 
    sessionStatus: 'Offline' 
  });

  const [health, setHealth] = useState({ 
    api: 'checking', 
    storage: 'checking' 
  });

  const TOTAL_QUOTA = 1524 * 1024 * 1024;

  useEffect(() => {
    async function fetchSystemData() {
      try {
        const { data: usageData, error: usageError } = await supabase.rpc('get_system_usage');
        const { error: storageError } = await supabase.storage.listBuckets();
        const { data: sessionData } = await supabase.auth.getSession();

        if (usageData?.[0]) {
          const db = parseInt(usageData[0].db_size_bytes) || 0;
          const storage = parseInt(usageData[0].storage_size_bytes) || 0;
          setUsage({ db, storage, total: db + storage });
        }

        setStats({
          lastLogin: sessionData.session?.user?.last_sign_in_at,
          sessionStatus: sessionData.session ? 'Active' : 'Expired'
        });

        setHealth({
          api: usageError ? 'error' : 'online',
          storage: storageError ? 'error' : 'online'
        });

      } catch (err) {
        console.error("System Fetch Error:", err);
        setHealth({ api: 'error', storage: 'error' });
      } finally {
        setLoading(false);
      }
    }
    fetchSystemData();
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
        title: 'Export Complete',
        html: `Successfully processed <strong>${data.length}</strong> records.`,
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
      
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Backup Failed', text: err.message });
    } finally {
      setBackingUp(false);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const usagePercent = (usage.total / TOTAL_QUOTA) * 100;
  const getStatusColor = (percent) => {
    if (percent > 85) return 'danger';
    if (percent > 60) return 'warning';
    return 'primary';
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      <div className="flex-shrink-0">
        <Sidebar />
      </div>
      <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <Header />
        
        <main className="p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
            <div>
              <h5 className="fw-bold text-custom mb-1">System Settings</h5>
              <p className="text-muted mb-0">Manage your database, storage, and infrastructure limits.</p>
            </div>
            <div className="mt-3 mt-md-0">
              <span className="badge text-dark border px-3 py-2 rounded-pill shadow-sm">
                <i className="bi bi-cloud-check-fill text-success me-2"></i>
                Supabase Free Tier
              </span>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm p-3 border h-100">
                <h6 className="fw-bold small text-muted text-uppercase mb-2">Admin Info</h6>
                <div className="d-flex align-items-center">
                  <div className="bg-light p-2 rounded-circle me-3">
                    <i className="bi bi-person-badge text-custom fs-3"></i>
                  </div>
                  <div>
                    <div className="small text-muted">Last Sign In</div>
                    <div className="fw-bold small">
                      {stats.lastLogin ? new Date(stats.lastLogin).toLocaleString() : 'N/A'}
                    </div>
                  </div>
                </div>
                <hr className="my-3 opacity-25" />
                <div className="small text-muted">
                  <i className="bi bi-clock-history me-2"></i>
                  Session: <span className="text-dark fw-medium">{stats.sessionStatus}</span>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm border h-100">
                <div className="card-body">
                  <h6 className="fw-bold small text-uppercase text-muted">Service Health</h6>
                  <div className="table-responsive">
                    <table className="table table-borderless align-middle mb-0">
                      <tbody>
                        <tr className="border-bottom">
                          <td><i className="bi bi-database me-2 text-primary"></i> DB Engine</td>
                          <td className="text-end">
                            <span className={`badge bg-${health.api === 'online' ? 'success' : 'danger'}-subtle text-${health.api === 'online' ? 'success' : 'danger'} px-3`}>
                              {health.api.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                        <tr className="border-bottom">
                          <td><i className="bi bi-hdd-network me-2 text-info"></i> Storage</td>
                          <td className="text-end">
                            <span className={`badge bg-${health.storage === 'online' ? 'success' : 'danger'}-subtle text-${health.storage === 'online' ? 'success' : 'danger'} px-3`}>
                              {health.storage === 'online' ? 'OPERATIONAL' : 'DOWN'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td><i className="bi bi-shield-check me-2 text-secondary"></i> Auth</td>
                          <td className="text-end">
                            <span className="badge bg-info-subtle text-info px-3">{stats.sessionStatus.toUpperCase()}</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-8">
              <div className="card border-0 shadow-sm rounded h-100">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <p className="fw-bold mb-0 text-uppercase text-muted">Resource Utilization</p>
                    {!loading && (
                      <span className={`small fw-bold text-${getStatusColor(usagePercent)}`}>
                        {usagePercent.toFixed(1)}% Capacity
                      </span>
                    )}
                  </div>

                  {loading ? (
                    <div className="py-5 text-center">
                      <div className="spinner-border text-primary" role="status"></div>
                    </div>
                  ) : (
                    <>
                      <div className="progress mb-4" style={{ height: '12px', borderRadius: '10px', backgroundColor: '#e9ecef' }}>
                        <div 
                          className={`progress-bar progress-bar-striped progress-bar-animated bg-${getStatusColor(usagePercent)}`} 
                          style={{ width: `${usagePercent}%` }}
                        ></div>
                      </div>

                      <div className="row g-4">
                        <div className="col-md-4">
                          <div className="p-3 bg-light rounded-3 border-bottom border-3 border-primary">
                            <div className="text-muted small mb-1">Database Size 500MB</div>
                            <p className="fw-bold mb-0">{formatBytes(usage.db)}</p>
                            <div className="progress mt-2 mb-2" style={{height: '4px'}}>
                              <div className="progress-bar" style={{width: `${(usage.db / (500 * 1024 * 1024)) * 100}%`}}></div>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="p-3 bg-light rounded-3 border-bottom border-3 border-info">
                            <div className="text-muted small mb-1">File Storage 1GB</div>
                            <p className="fw-bold mb-0">{formatBytes(usage.storage)}</p>
                            <div className="progress mt-2 mb-2" style={{height: '4px'}}>
                              <div className="progress-bar bg-info" style={{width: `${(usage.storage / (1024 * 1024 * 1024)) * 100}%`}}></div>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="p-3 bg-light rounded-3 border-bottom border-3 border-dark">
                            <div className="text-muted small mb-1">Total Available</div>
                            <p className="fw-bold mb-0">{formatBytes(TOTAL_QUOTA - usage.total)}</p>
                            <small className="text-muted">Remaining space</small>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded text-dark h-100">
                <div className="card-body p-4 d-flex flex-column justify-content-center">
                  <i className="bi bi-shield-lock-fill display-5 mb-3 text-custom"></i>
                  <h6 className="fw-bold">Security & Backups</h6>
                  <p className="small opacity-75">Backups are currently manual. We recommend exporting your data weekly to ensure high availability and disaster recovery.</p>
                  <button 
                    style={{fontSize: '12px'}}
                    onClick={handleBackup} 
                    disabled={backingUp}
                    className="btn bg-purple text-white fw-bold mt-2 btn-sm"
                  >
                    {backingUp ? (
                      <><span className="spinner-border spinner-border-sm me-2"></span>Extracting...</>
                    ) : (
                      <><i className="bi bi-cloud-download me-2"></i>Download JSON Backup</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}