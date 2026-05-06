'use client'

import { useState, useEffect } from "react";
import Sidebar from "../../../components/sidebar";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Settings() {
    const supabase = createBrowserSupabaseClient();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');

    const [profile, setProfile] = useState({
        id: "",
        fullName: "",
        email: "",
        role: "",
    });

    // New state for System Settings
    const [systemConfig, setSystemConfig] = useState({
        lowStockAlert: 5,
        allowNegativeStock: false,
        autoSKU: true,
        enableHCaptcha: true
    });

    useEffect(() => {
        async function fetchProfileData() {
            setLoading(true);
            try {
                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    const { data, error } = await supabase
                        .from('profiles')
                        .select('id, full_name, email, role')
                        .eq('id', user.id)
                        .single();

                    if (error) throw error;

                    if (data) {
                        setProfile({
                            id: data.id,
                            fullName: data.full_name || "",
                            email: data.email || user.email,
                            role: data.role || "User",
                        });
                    }
                }
            } catch (err) {
                console.error("Error fetching profile:", err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchProfileData();
    }, []);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: profile.fullName,
                    role: profile.role
                })
                .eq('id', profile.id);

            if (error) throw error;

            showSuccessToast("Profile Updated");
        } catch (err) {
            Swal.fire("Error", err.message, "error");
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        const newPassword = e.target.newPassword.value;
        const { error } = await supabase.auth.updateUser({ password: newPassword });

        if (error) {
            Swal.fire("Security Error", error.message, "error");
        } else {
            Swal.fire("Success", "Password updated successfully", "success");
            e.target.reset();
        }
    };

    const showSuccessToast = (title) => {
        Swal.fire({
            icon: 'success',
            title: title,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    };

    return (
        <div className="d-flex bg-light min-vh-100">
            <div className="flex-shrink-0"><Sidebar /></div>

            <div className="flex-grow-1 p-4 p-md-5" style={{ backgroundColor: '#f8fafc' }}>
                <div className="container-fluid">
                    <div className="mb-4">
                        <h2 className="fw-bold text-dark mb-1">System Settings</h2>
                        <p className="text-muted">Configure your inventory logic and manage your account.</p>
                    </div>

                    {/* Navigation Tabs */}
                    <ul className="nav nav-pills mb-4 bg-white p-2 rounded-3 shadow-sm d-inline-flex">
                        <li className="nav-item">
                            <button className={`nav-link px-4 ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
                                <i className="bi bi-person-circle me-2"></i>Profile
                            </button>
                        </li>
                        <li className="nav-item">
                            <button className={`nav-link px-4 ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>
                                <i className="bi bi-box-seam me-2"></i>Inventory Rules
                            </button>
                        </li>
                        <li className="nav-item">
                            <button className={`nav-link px-4 ${activeTab === 'data' ? 'active' : ''}`} onClick={() => setActiveTab('data')}>
                                <i className="bi bi-database-fill me-2"></i>Data & Export
                            </button>
                        </li>
                    </ul>

                    {loading ? (
                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                    ) : (
                        <div className="row g-4">
                            <div className="col-lg-8">
                                {/* TAB 1: PROFILE SETTINGS */}
                                {activeTab === 'profile' && (
                                    <div className="card border-0 shadow-sm rounded-4 animate__animated animate__fadeIn">
                                        <div className="card-header bg-white border-0 pt-4 px-4">
                                            <h5 className="fw-bold mb-0">Personal Information</h5>
                                        </div>
                                        <div className="card-body p-4">
                                            <form onSubmit={handleProfileUpdate}>
                                                <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
                                                    <img 
                                                        src={`https://ui-avatars.com/api/?name=${profile.fullName || 'User'}&background=0d6efd&color=fff&bold=true`} 
                                                        className="rounded-4 shadow-sm me-3" 
                                                        width="70" height="70" alt="Avatar" 
                                                    />
                                                    <div>
                                                        <h6 className="mb-0 fw-bold">{profile.fullName || 'User Name'}</h6>
                                                        <span className="badge bg-primary-subtle text-primary mt-1">{profile.role}</span>
                                                    </div>
                                                </div>
                                                <div className="row g-3">
                                                    <div className="col-md-6">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Full Name</label>
                                                        <input type="text" className="form-control form-control-lg fs-6" value={profile.fullName} onChange={(e) => setProfile({...profile, fullName: e.target.value})} />
                                                    </div>
                                                    <div className="col-md-6">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Role</label>
                                                        <input type="text" className="form-control form-control-lg fs-6" value={profile.role} onChange={(e) => setProfile({...profile, role: e.target.value})} />
                                                    </div>
                                                    <div className="col-12">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Email</label>
                                                        <input type="email" className="form-control form-control-lg fs-6 bg-light" value={profile.email} disabled />
                                                    </div>
                                                </div>
                                                <button type="submit" className="btn btn-primary mt-4 px-4 py-2" disabled={saving}>
                                                    {saving ? "Saving..." : "Save Changes"}
                                                </button>
                                            </form>
                                        </div>
                                    </div>
                                )}

                                {/* TAB 2: INVENTORY RULES */}
                                {activeTab === 'inventory' && (
                                    <div className="card border-0 shadow-sm rounded-4 animate__animated animate__fadeIn">
                                        <div className="card-body p-4">
                                            <h5 className="fw-bold mb-4">Inventory Configuration</h5>
                                            <div className="mb-4">
                                                <label className="form-label fw-bold">Low Stock Alert Threshold</label>
                                                <input type="number" className="form-control w-25" value={systemConfig.lowStockAlert} onChange={(e) => setSystemConfig({...systemConfig, lowStockAlert: e.target.value})} />
                                                <div className="form-text">System will highlight items with quantities below this value.</div>
                                            </div>
                                            <hr />
                                            <div className="form-check form-switch mb-3">
                                                <input className="form-check-input" type="checkbox" checked={systemConfig.allowNegativeStock} onChange={(e) => setSystemConfig({...systemConfig, allowNegativeStock: e.target.checked})} />
                                                <label className="form-check-label fw-semibold">Allow Negative Stock Count</label>
                                                <p className="small text-muted">Allow the system to issue items even if stock is zero.</p>
                                            </div>
                                            <div className="form-check form-switch mb-3">
                                                <input className="form-check-input" type="checkbox" checked={systemConfig.autoSKU} onChange={(e) => setSystemConfig({...systemConfig, autoSKU: e.target.checked})} />
                                                <label className="form-check-label fw-semibold">Auto-Generate Product Codes</label>
                                            </div>
                                            <button className="btn btn-primary mt-3 px-4" onClick={() => showSuccessToast("System Rules Updated")}>Update Rules</button>
                                        </div>
                                    </div>
                                )}

                                {/* TAB 3: DATA & EXPORT */}
                                {activeTab === 'data' && (
                                    <div className="card border-0 shadow-sm rounded-4 animate__animated animate__fadeIn">
                                        <div className="card-body p-4">
                                            <h5 className="fw-bold mb-4">Data Management</h5>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <div className="p-3 border rounded-3 bg-light">
                                                        <h6 className="fw-bold"><i className="bi bi-file-earmark-spreadsheet me-2"></i>Export Inventory</h6>
                                                        <p className="small text-muted">Download all stock records in CSV format for Excel.</p>
                                                        <button className="btn btn-outline-dark btn-sm w-100">Download CSV</button>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="p-3 border rounded-3 bg-light">
                                                        <h6 className="fw-bold"><i className="bi bi-clock-history me-2"></i>Audit Logs</h6>
                                                        <p className="small text-muted">Export system login and activity history.</p>
                                                        <button className="btn btn-outline-dark btn-sm w-100">Export Logs</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* RIGHT COLUMN: SECURITY & INFO */}
                            <div className="col-lg-4">
                                <div className="card border-0 shadow-sm rounded-4 mb-4">
                                    <div className="card-body p-4">
                                        <div className="d-flex align-items-center mb-4">
                                            <div className="bg-danger-subtle p-2 rounded-3 me-3">
                                                <i className="bi bi-shield-lock-fill text-danger fs-4"></i>
                                            </div>
                                            <h5 className="fw-bold mb-0">Security</h5>
                                        </div>
                                        <form onSubmit={handlePasswordUpdate}>
                                            <div className="mb-3">
                                                <label className="form-label small fw-bold text-muted text-uppercase">Update Password</label>
                                                <input name="newPassword" type="password" className="form-control" placeholder="New Password" required minLength={6} />
                                            </div>
                                            <button type="submit" className="btn btn-outline-danger w-100 fw-bold">Change Password</button>
                                        </form>
                                    </div>
                                </div>
                                <div className="card border-0 shadow-sm rounded-4 bg-dark text-white p-3">
                                    <div className="card-body">
                                        <h6 className="text-uppercase fw-bold mb-3 opacity-50 small">System Info</h6>
                                        <div className="mb-2">
                                            <small className="d-block opacity-50 text-uppercase fw-bold" style={{ fontSize: '10px' }}>Server Status</small>
                                            <span className="small text-success"><i className="bi bi-circle-fill me-2 small"></i>Operational</span>
                                        </div>
                                        <div className="mb-0">
                                            <small className="d-block opacity-50 text-uppercase fw-bold" style={{ fontSize: '10px' }}>User Context ID</small>
                                            <code className="text-info small">{profile.id.substring(0, 18)}...</code>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}