'use client'

import { useState, useEffect } from "react";
import Sidebar from "../../../components/sidebar";
import Swal from "sweetalert2";
import { createClient } from "@/utils/supabaseClient"; 

export default function Settings() {
    const supabase = createClient();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [profile, setProfile] = useState({
        id: "",
        fullName: "",
        email: "",
        role: "",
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

            Swal.fire({
                icon: 'success',
                title: 'Changes Saved',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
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

    return (
        <div className="d-flex bg-light min-vh-100">
            <div className="flex-shrink-0"><Sidebar /></div>
            
            <div className="flex-grow-1 p-4 p-md-5" style={{ backgroundColor: '#f8fafc' }}>
                <div className="container-fluid">
                    <div className="mb-5">
                        <h2 className="fw-bold text-dark mb-1">Account Settings</h2>
                        <p className="text-muted">Manage your personal information, security preferences, and system configuration.</p>
                    </div>

                    {loading ? (
                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                    ) : (
                        <div className="row g-4">
                            <div className="col-lg-8">
                                <div className="card border-0 shadow-sm rounded-4 mb-4">
                                    <div className="card-header bg-white border-0 pt-4 px-4">
                                        <h5 className="fw-bold mb-0">Personal Information</h5>
                                    </div>
                                    <div className="card-body p-4">
                                        <form onSubmit={handleProfileUpdate}>
                                            <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
                                                 <img 
                                                    src={`https://ui-avatars.com/api/?name=${profile.fullName || 'User'}&background=111&color=fff&bold=true`} 
                                                    className="rounded-4 shadow-sm me-3" 
                                                    width="80" height="80" alt="Avatar" 
                                                />
                                                <div>
                                                    <h6 className="mb-1 fw-bold">{profile.fullName || 'User Name'}</h6>
                                                    <p className="text-muted small mb-0">{profile.email}</p>
                                                    <span className="badge bg-primary-subtle text-primary mt-2">{profile.role}</span>
                                                </div>
                                            </div>

                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="form-label small fw-bold text-muted text-uppercase">Display Name</label>
                                                    <input 
                                                        type="text" 
                                                        className="form-control form-control-lg fs-6" 
                                                        value={profile.fullName}
                                                        onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label small fw-bold text-muted text-uppercase">Role / Title</label>
                                                    <input 
                                                        type="text" 
                                                        className="form-control form-control-lg fs-6" 
                                                        value={profile.role}
                                                        onChange={(e) => setProfile({...profile, role: e.target.value})}
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label small fw-bold text-muted text-uppercase">Email Address</label>
                                                    <input type="email" className="form-control form-control-lg fs-6 bg-light" value={profile.email} disabled />
                                                    <div className="form-text">Primary email cannot be changed from this panel.</div>
                                                </div>
                                            </div>
                                            <div className="mt-4">
                                                <button type="submit" className="btn btn-primary px-4 py-2 fw-semibold" disabled={saving}>
                                                    {saving ? "Saving Changes..." : "Save Profile Changes"}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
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
                                                <label className="form-label small fw-bold text-muted text-uppercase">New Password</label>
                                                <input name="newPassword" type="password" className="form-control" placeholder="••••••••" required minLength={6} />
                                            </div>
                                            <button type="submit" className="btn btn-outline-danger w-100 fw-bold">Update Password</button>
                                        </form>
                                    </div>
                                </div>
                                <div className="card border-0 shadow-sm rounded-4 bg-dark text-white">
                                    <div className="card-body p-4">
                                        <h6 className="text-uppercase fw-bold mb-4 opacity-50 small">Session Information</h6>
                                        <div className="mb-3">
                                            <small className="d-block opacity-50 text-uppercase fw-bold">User ID</small>
                                            <code className="text-info">{profile.id}</code>
                                        </div>
                                        <div className="mb-3">
                                            <small className="d-block opacity-50 text-uppercase fw-bold">App Version</small>
                                            <span className="small">v1.0.4-stable</span>
                                        </div>
                                        <div className="mb-0">
                                            <small className="d-block opacity-50 text-uppercase fw-bold">Server Status</small>
                                            <span className="small text-success">
                                                <i className="bi bi-circle-fill me-2 small"></i>Operational
                                            </span>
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